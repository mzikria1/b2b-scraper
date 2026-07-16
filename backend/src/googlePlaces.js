import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const API_KEY = process.env.GOOGLE_PLACES_API_KEY;
const BASE_URL = 'https://maps.googleapis.com/maps/api/place';

let progressCallback = null;

export function setProgressCallback(callback) {
  progressCallback = callback;
}

async function enrichWebsite(website) {
  const result = { email: 'N/A', facebook: 'N/A', instagram: 'N/A', linkedin: 'N/A' };
  if (!website || website === 'N/A') return result;
  try {
    const response = await axios.get(website, { timeout: 2000, headers: { 'User-Agent': 'Mozilla/5.0' } });
    const html = response.data;
    const emailMatch = html.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    if (emailMatch) result.email = emailMatch[0];
    const patterns = {
      facebook: /facebook\.com\/[a-zA-Z0-9._-]+/,
      instagram: /instagram\.com\/[a-zA-Z0-9._-]+/,
      linkedin: /linkedin\.com\/(company|in)\/[a-zA-Z0-9._-]+/
    };
    for (const [key, pattern] of Object.entries(patterns)) {
      const match = html.match(pattern);
      if (match) result[key] = `https://${match[0]}`;
    }
  } catch (error) {}
  return result;
}

function removeDuplicates(leads) {
  const seen = new Set();
  const unique = [];
  for (const lead of leads) {
    const key = `${lead.phone}_${lead.company_name}`.trim();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(lead);
    }
  }
  console.log(`✅ Removed ${leads.length - unique.length} duplicates`);
  return unique;
}

export async function searchGooglePlaces(business, city, maxResults = 200) {
  console.log(`🔍 Searching ${business} in ${city}, Pakistan`);
  if (!API_KEY) return null;

  try {
    let allResults = [];
    let nextPageToken = null;
    let pageCount = 0;
    const maxPages = 20;
    
    if (progressCallback) progressCallback({ status: 'Searching Google Maps...', progress: 5 });

    while (pageCount < maxPages && allResults.length < maxResults) {
      const searchUrl = `${BASE_URL}/textsearch/json?query=${encodeURIComponent(`${business} ${city} Pakistan`)}&key=${API_KEY}${nextPageToken ? `&pagetoken=${nextPageToken}` : ''}`;
      const searchResponse = await axios.get(searchUrl, { timeout: 15000 });
      if (searchResponse.data.status !== 'OK') break;
      
      const places = searchResponse.data.results || [];
      for (const place of places) {
        if (allResults.length >= maxResults) break;
        try {
          const detailUrl = `${BASE_URL}/details/json?place_id=${place.place_id}&fields=name,formatted_address,formatted_phone_number,website,rating,user_ratings_total,url&key=${API_KEY}`;
          const detailResponse = await axios.get(detailUrl, { timeout: 5000 });
          if (detailResponse.data.status === 'OK') {
            const detail = detailResponse.data.result;
            allResults.push({
              company_name: detail.name || place.name || 'N/A',
              address: detail.formatted_address || place.formatted_address || 'N/A',
              phone: detail.formatted_phone_number || 'N/A',
              website: detail.website || 'N/A',
              email: 'N/A',
              instagram: 'N/A',
              facebook: 'N/A',
              linkedin: 'N/A',
              rating: detail.rating || 'N/A',
              reviews: detail.user_ratings_total || 'N/A',
              map_url: detail.url || place.url || `https://www.google.com/maps/search/${encodeURIComponent(place.name)}`
            });
          }
        } catch (error) {}
      }
      nextPageToken = searchResponse.data.next_page_token;
      pageCount++;
      if (nextPageToken) await new Promise(resolve => setTimeout(resolve, 800));
    }

    allResults = removeDuplicates(allResults);

    if (progressCallback) progressCallback({ status: 'Enriching with emails & social...', progress: 30 });

    const enriched = [];
    const batchSize = 15;
    for (let i = 0; i < allResults.length; i += batchSize) {
      const batch = allResults.slice(i, i + batchSize);
      const promises = batch.map(async (lead) => {
        let social = { email: 'N/A', facebook: 'N/A', instagram: 'N/A', linkedin: 'N/A' };
        if (lead.website && lead.website !== 'N/A') {
          social = await enrichWebsite(lead.website);
        }
        return { ...lead, ...social };
      });
      const batchResults = await Promise.all(promises);
      enriched.push(...batchResults);
      if (progressCallback) {
        const pct = 30 + Math.round((i + batch.length) / allResults.length * 60);
        progressCallback({ 
          status: `Enriched ${Math.min(i + batch.length, allResults.length)}/${allResults.length} leads...`, 
          progress: Math.min(pct, 95)
        });
      }
    }

    const finalUnique = removeDuplicates(enriched);

    if (progressCallback) progressCallback({ status: '✅ Done!', progress: 100 });
    console.log(`✅ Total: ${finalUnique.length} unique leads`);
    return finalUnique;

  } catch (error) {
    console.error('❌ Error:', error.message);
    return null;
  }
}

export async function searchMultipleCities(business, cities, maxPerCity = 100) {
  let allLeads = [];
  for (const city of cities) {
    if (progressCallback) progressCallback({ status: `Searching ${city}...`, progress: 10 });
    const leads = await searchGooglePlaces(business, city, maxPerCity);
    if (leads && leads.length > 0) allLeads = [...allLeads, ...leads];
  }
  return removeDuplicates(allLeads);
}

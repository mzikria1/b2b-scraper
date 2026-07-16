import dotenv from 'dotenv';
dotenv.config();

// DISABLE APIFY - Use real Google Maps scraping directly
export async function searchLeadsWithApify(business, city, country) {
  console.log(`⚠️ Using real Google Maps scraping instead of Apify`);
  return null;
}

// Use REAL Google Maps scraping with Playwright
export async function searchLeadsWithFallback(business, city, country) {
  console.log(`🔍 Real Google Maps scraping for ${business} in ${city}, ${country}`);
  
  // Import and use the real scraper
  const { scrapeGoogleMaps } = await import('./scraper.js');
  return await scrapeGoogleMaps(business, city, country);
}

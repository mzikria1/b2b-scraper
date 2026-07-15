import { chromium } from 'playwright';

export async function scrapeGoogleMaps(business, city, country) {
  console.log(`🔍 Searching for ${business} in ${city}, ${country}`);

  try {
    const browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();

    const searchUrl = `https://www.google.com/maps/search/${encodeURIComponent(`${business} ${city} ${country}`)}`;
    console.log(`🌐 Navigating to: ${searchUrl}`);

    await page.goto(searchUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(5000);

    for (let i = 0; i < 8; i++) {
      await page.evaluate(() => window.scrollBy(0, 1000));
      await page.waitForTimeout(1500);
    }

    const leads = await page.evaluate(() => {
      const results = [];
      const items = document.querySelectorAll('a[aria-label]');
      
      items.forEach((item) => {
        const text = item.textContent || '';
        const lines = text.split('\n').filter(l => l.trim());
        
        if (lines.length > 0 && !text.includes('Google') && !text.includes('maps')) {
          let name = '';
          let address = '';
          let phone = '';
          let website = '';
          
          for (let i = 0; i < Math.min(lines.length, 10); i++) {
            const line = lines[i].trim();
            
            if (i === 0 && line.length > 2 && !line.includes('·')) {
              name = line;
            } else if (line.match(/[0-9]{3,}[- ]?[0-9]{3,}[- ]?[0-9]{3,}/) || 
                       line.match(/0[0-9]{2,}/) || 
                       line.match(/\+[0-9]{1,3}[0-9]{9,}/)) {
              phone = line;
            } else if (line.includes('http') || line.includes('www.')) {
              website = line;
            } else if (line.length > 15 && !line.includes('·') && 
                       !line.match(/[0-9]{3,}/) && !line.includes('★') &&
                       !line.includes('reviews') && !line.match(/[0-9]+\.[0-9]/)) {
              address = line;
            }
          }
          
          if (!phone || phone === 'N/A') {
            for (const line of lines) {
              if (line.match(/[0-9]{3,}[- ]?[0-9]{3,}[- ]?[0-9]{3,}/) || 
                  line.match(/0[0-9]{2,}/) || 
                  line.match(/\+[0-9]{1,3}[0-9]{9,}/)) {
                phone = line;
                break;
              }
            }
          }
          
          if (name && name.length > 2) {
            results.push({
              company_name: name,
              address: address || 'N/A',
              phone: phone || 'N/A',
              website: website || 'N/A',
              email: 'N/A',
              instagram: 'N/A',
              facebook: 'N/A',
              linkedin: 'N/A',
              map_url: `https://www.google.com/maps/search/${encodeURIComponent(name)}`
            });
          }
        }
      });
      
      return results;
    });

    await browser.close();
    console.log(`✅ Found ${leads.length} leads`);
    return leads;
  } catch (error) {
    console.error('Scraping error:', error.message);
    return [];
  }
}

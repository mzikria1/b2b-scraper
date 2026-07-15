# 🚀 B2B Lead Scraper

Open-source B2B lead generation tool for domestic and international lead extraction.

## Features
- ✅ Location-wise lead extraction
- ✅ Company Name, Contact Number, Email, Address, Website
- ✅ Optional: Instagram, Facebook, LinkedIn, Map URL
- ✅ Export to Microsoft Excel
- ✅ Docker deployment
- ✅ User-friendly interface

## Quick Start
```bash
# Clone the repository
git clone https://github.com/mzikria1/b2b-scraper.git
cd b2b-scraper

# Start with Docker
docker compose up -d

# Access at http://localhost:3000
# Login: admin / admin123


### 2. **Add .gitignore**
```bash
cat > .gitignore << 'EOF'
node_modules/
.env
*.log
.DS_Store
dist/
build/
*.db

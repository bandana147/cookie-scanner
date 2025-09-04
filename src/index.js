import puppeteer from 'puppeteer-core';

async function findChrome() {
    const paths = [
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', // macOS
        '/usr/bin/google-chrome',                                      // Linux
        '/usr/bin/chromium-browser',                                  // Linux
        'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',  // Windows
        'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'
    ];

    for (const path of paths) {
        try {
            const fs = await import('fs');
            await fs.promises.access(path);
            return path;
        } catch (error) {
            continue;
        }
    }
    throw new Error('Could not find Chrome installation. Please install Google Chrome.');
}

export async function scanCookies(url) {
    let browser = null;
    
    try {
        const executablePath = await findChrome();
        
        browser = await puppeteer.launch({
            executablePath,
            headless: 'new',
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-web-security',
                '--disable-features=IsolateOrigins,site-per-process'
            ]
        });
        
        const page = await browser.newPage();
        
        await page.setViewport({
            width: 1280,
            height: 800
        });

        await page.setExtraHTTPHeaders({
            'Accept-Language': 'en-US,en;q=0.9',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8',
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
        });

        const headerCookies = new Set();
        page.on('response', response => {
            try {
                const headers = response.headers();
                const setCookie = headers['set-cookie'];
                if (setCookie) {
                    if (Array.isArray(setCookie)) {
                        setCookie.forEach(cookie => headerCookies.add(cookie.split(';')[0]));
                    } else {
                        headerCookies.add(setCookie.split(';')[0]);
                    }
                }
            } catch (error) {
                // Ignore response processing errors
            }
        });

        await page.goto(url, {
            waitUntil: 'networkidle0',
            timeout: 30000
        });

        await page.waitForTimeout(2000);

        const browserCookies = await page.cookies();
        
        const jsCookies = await page.evaluate(() => {
            try {
                return document.cookie.split(';')
                    .map(cookie => cookie.trim())
                    .filter(cookie => cookie.length > 0);
            } catch (error) {
                return [];
            }
        });

        return {
            browserCookies: browserCookies.map(cookie => ({
                name: cookie.name,
                value: cookie.value,
                domain: cookie.domain,
                path: cookie.path,
                expires: cookie.expires ? new Date(cookie.expires * 1000).toUTCString() : 'Session Cookie',
                httpOnly: cookie.httpOnly,
                secure: cookie.secure,
                sameSite: cookie.sameSite
            })),
            headerCookies: Array.from(headerCookies),
            jsCookies: jsCookies
        };

    } catch (error) {
        throw new Error(`Failed to scan cookies: ${error.message}`);
    } finally {
        if (browser) {
            await browser.close();
        }
    }
}

// Handle direct CLI usage
if (process.argv[2]) {
    scanCookies(process.argv[2])
        .then(cookies => console.log(JSON.stringify(cookies, null, 2)))
        .catch(error => console.error('Error:', error.message));
}
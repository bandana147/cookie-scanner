# Cookie Scanner

A Node.js tool that uses Puppeteer to scan and analyze cookies set by websites. This tool captures cookies through multiple methods:

1. Browser context cookies (including HttpOnly cookies)
2. Cookies set via Set-Cookie headers
3. Cookies set via JavaScript

## Installation

```bash
npm install
```

## Usage

Run the scanner by providing a URL as a command line argument:

```bash
npm start https://example.com
```

## Output

The tool will display cookies found through different methods:

- Browser context cookies: Shows all cookies with their complete attributes (domain, path, expiry, etc.)
- Set-Cookie header cookies: Shows cookies set via HTTP headers
- JavaScript cookies: Shows cookies accessible via document.cookie

## Features

- Captures HttpOnly cookies
- Monitors Set-Cookie headers during page load
- Waits for network idle to ensure all cookies are captured
- Color-coded output for better readability
- Detailed cookie attributes for browser context cookies

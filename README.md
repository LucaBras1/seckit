# SecKit - White Hat Security Toolkit

A collection of client-side security tools for ethical hackers, penetration testers, and IT professionals. All cryptographic operations run entirely in your browser - no data is ever sent to any server.

## Features

### SSH Key Generator
- Generate Ed25519 and RSA (2048/4096-bit) key pairs
- OpenSSH format output compatible with all major platforms
- MD5 and SHA256 fingerprint calculation
- Download keys as files or copy to clipboard

### Password Analyzer
- Real-time password strength analysis
- Entropy calculation and crack time estimation
- Pattern detection (repeating chars, sequences, common words)
- Have I Been Pwned integration with k-Anonymity
- Secure password generator with customizable options

## Security

- **Client-Side Only**: All cryptographic operations are performed in your browser using the Web Crypto API
- **No Data Transmission**: Your passwords and keys never leave your device (except HIBP check which uses k-Anonymity)
- **HIBP Privacy**: Only the first 5 characters of your password's SHA-1 hash are sent to the HIBP API
- **CSP Headers**: Strict Content Security Policy to prevent XSS attacks
- **No Tracking**: No analytics, no cookies, no tracking

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS + shadcn/ui
- **Crypto**: Web Crypto API (native browser)

## Getting Started

### Prerequisites

- Node.js 18.17 or later
- npm, yarn, or pnpm

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/seckit.git
cd seckit

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser.

### Build for Production

```bash
npm run build
npm start
```

## Deployment

### Vercel (Recommended)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/yourusername/seckit)

### Other Platforms

The app is a standard Next.js application and can be deployed to any platform that supports Node.js:
- Netlify
- Railway
- Docker
- Self-hosted

## Legal Disclaimer

This toolkit is intended for **educational purposes** and **authorized security testing only**. By using these tools, you agree to:

- Use them only on systems you own or have explicit written permission to test
- Comply with all applicable local, state, national, and international laws
- Take full responsibility for any consequences of using these tools
- Never use these tools for malicious purposes or unauthorized access

The developers of SecKit are not responsible for any misuse or damage caused by these tools.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Have I Been Pwned](https://haveibeenpwned.com/) for the password breach API
- [shadcn/ui](https://ui.shadcn.com/) for the beautiful UI components
- [OpenSSH](https://www.openssh.com/) for the SSH key format specifications

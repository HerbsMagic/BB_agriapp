import { NextResponse } from 'next/server';
import https from 'https';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');

  if (!code || code.length !== 6) {
    return NextResponse.json({ error: "Invalid pincode" }, { status: 400 });
  }

  // Use raw https.get to bypass the expired SSL certificate of api.postalpincode.in
  return new Promise<NextResponse>((resolve) => {
    https.get(`https://api.postalpincode.in/pincode/${code}`, {
      rejectUnauthorized: false // This ignores the CERT_HAS_EXPIRED error
    }, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve(NextResponse.json(json));
        } catch (e) {
          resolve(NextResponse.json({ error: "Failed to parse API response" }, { status: 500 }));
        }
      });
    }).on('error', (err) => {
      resolve(NextResponse.json({ error: err.message }, { status: 500 }));
    });
  });
}

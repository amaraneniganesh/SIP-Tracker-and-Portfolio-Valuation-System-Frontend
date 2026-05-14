import { NextResponse } from 'next/server';

const BACKEND_URL = 'http://localhost:4000/api';

async function proxyRequest(request, pathString, method) {
  const token = request.cookies.get('token')?.value;
  const headers = new Headers();
  
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  
  const contentType = request.headers.get('content-type');
  if (contentType) {
    headers.set('Content-Type', contentType);
  }

  let body = null;
  if (method !== 'GET' && method !== 'HEAD') {
    try {
        body = await request.text();
    } catch(e) {}
  }

  const backendUrl = `${BACKEND_URL}/${pathString}${request.nextUrl.search}`;

  try {
    const res = await fetch(backendUrl, {
      method,
      headers,
      body: body || undefined,
    });

    const responseBody = await res.text();
    
    return new NextResponse(responseBody, {
      status: res.status,
      headers: {
        'Content-Type': res.headers.get('content-type') || 'application/json',
      },
    });
  } catch (error) {
    return NextResponse.json({ error: "Backend proxy error", details: error.message }, { status: 500 });
  }
}

export async function POST(request, props) {
  const params = await props.params;
  const pathParts = params.path || [];
  const pathString = pathParts.join('/');
  
  if (pathString === 'investors/login') {
    const body = await request.json();
    const res = await fetch(`${BACKEND_URL}/investors/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    
    if (res.ok && data.token) {
      // After basic login, fetch profile data to match original logic
      let fullUser = data.user;
      try {
        const profileRes = await fetch(`${BACKEND_URL}/investors/${data.user.id}`, {
          headers: { 'Authorization': `Bearer ${data.token}` }
        });
        const profileData = await profileRes.json();
        fullUser = { ...data.user, email: profileData.email, phone: profileData.phone };
      } catch(e) {
        // Ignore and just use basic user if profile fetch fails
      }

      data.user = fullUser;
      const response = NextResponse.json(data);
      
      response.cookies.set({
        name: 'token',
        value: data.token,
        httpOnly: true,
        path: '/',
        maxAge: 7 * 24 * 60 * 60,
      });
      response.cookies.set({
        name: 'user',
        value: JSON.stringify(fullUser),
        path: '/',
        maxAge: 7 * 24 * 60 * 60,
      });
      return response;
    }
    return NextResponse.json(data, { status: res.status });
  }

  if (pathString === 'auth/logout') {
    const response = NextResponse.json({ success: true });
    response.cookies.delete('token');
    response.cookies.delete('user');
    return response;
  }

  return proxyRequest(request, pathString, 'POST');
}

export async function GET(request, props) {
  const params = await props.params;
  const pathParts = params.path || [];
  return proxyRequest(request, pathParts.join('/'), 'GET');
}

export async function PUT(request, props) {
  const params = await props.params;
  const pathParts = params.path || [];
  return proxyRequest(request, pathParts.join('/'), 'PUT');
}

export async function DELETE(request, props) {
  const params = await props.params;
  const pathParts = params.path || [];
  return proxyRequest(request, pathParts.join('/'), 'DELETE');
}


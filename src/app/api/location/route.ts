import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const lat = searchParams.get('lat');
    const lon = searchParams.get('lon');

    if (!lat || !lon) {
        return NextResponse.json({ error: 'Latitude and Longitude are required' }, { status: 400 });
    }

    try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`, {
            headers: {
                'User-Agent': 'WeatherApp/1.0', // Nominatim allows 'WeatherApp/1.0' or specific email. This is usually fine for low volume.
            },
        });

        if (!res.ok) {
            throw new Error(`Nominatim API error: ${res.statusText}`);
        }

        const data = await res.json();

        // Transform Nominatim response to match Open-Meteo structure expected by frontend
        const result = {
            id: data.place_id,
            name: data.address.city || data.address.town || data.address.village || data.address.suburb || "Unknown Location",
            latitude: parseFloat(data.lat),
            longitude: parseFloat(data.lon),
            country: data.address.country,
            admin1: data.address.state || data.address.region
        };

        return NextResponse.json({ results: [result] });
    } catch (error: any) {
        console.error("Reverse geocoding proxy error:", error);
        return NextResponse.json({
            error: 'Failed to fetch location data',
            details: error.message
        }, { status: 500 });
    }
}
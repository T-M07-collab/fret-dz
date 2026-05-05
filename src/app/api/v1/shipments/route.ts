import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { WILAYAS } from '@/lib/store';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const trackingCode = searchParams.get('tracking_code');
  const status = searchParams.get('status');
  const limit = parseInt(searchParams.get('limit') ?? '20');

  const authHeader = request.headers.get('authorization');
  const token = authHeader?.replace('Bearer ', '');

  if (!token) {
    return NextResponse.json({ error: 'Missing Authorization header' }, { status: 401 });
  }

  try {
    let query = supabase
      .from('shipments')
      .select('id, tracking_code, status, client_name, description, weight_kg, price, from_wilaya, to_wilaya, from_wilaya_name, to_wilaya_name, pickup_address, delivery_address, estimated_delivery, created_at, updated_at')
      .limit(limit)
      .order('created_at', { ascending: false });

    if (trackingCode) query = query.eq('tracking_code', trackingCode);
    if (status) query = query.eq('status', status);

    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      count: data?.length ?? 0,
      data: data ?? [],
      meta: {
        api_version: 'v1',
        platform: 'FRET-DZ',
        timestamp: new Date().toISOString(),
      },
    });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  const token = authHeader?.replace('Bearer ', '');

  if (!token) {
    return NextResponse.json({ error: 'Missing Authorization header' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { client_name, description, from_wilaya, to_wilaya, weight_kg, vehicle_type, pickup_address, delivery_address } = body;

    if (!client_name || !description || !from_wilaya || !to_wilaya) {
      return NextResponse.json({
        error: 'Missing required fields: client_name, description, from_wilaya, to_wilaya',
      }, { status: 400 });
    }

    // ✅ Resolve wilaya names
    const fromWilaya = WILAYAS.find(w => w.id === parseInt(from_wilaya));
    const toWilaya = WILAYAS.find(w => w.id === parseInt(to_wilaya));

    const tracking_code = `FDZ-API-${Date.now()}`;
    const price = 1500 + (weight_kg ?? 10) * 120;
    const commission = price * 0.1;

    const { data, error } = await supabase
      .from('shipments')
      .insert({
        tracking_code,
        client_name,
        description,
        from_wilaya: parseInt(from_wilaya),
        to_wilaya: parseInt(to_wilaya),
        from_wilaya_name: fromWilaya?.name_fr ?? null,  // ✅ fixed
        to_wilaya_name: toWilaya?.name_fr ?? null,      // ✅ fixed
        weight_kg: weight_kg ?? null,
        vehicle_type: vehicle_type ?? 'Camionnette',
        pickup_address: pickup_address ?? null,
        delivery_address: delivery_address ?? null,
        status: 'pending',
        price: Math.round(price),
        commission: Math.round(commission),
        payment_status: 'unpaid',
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      data: {
        tracking_code: data.tracking_code,
        status: data.status,
        price: data.price,
        commission: data.commission,
        created_at: data.created_at,
      },
      meta: { api_version: 'v1', platform: 'FRET-DZ' },
    }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
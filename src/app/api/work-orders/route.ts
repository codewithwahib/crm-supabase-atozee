import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('work_order_sales_orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (
      !body.client_name ||
      !body.date ||
      !body.po_number ||
      !body.po_date ||
      !body.po_value ||
      !body.sales_delivery_date ||
      !body.authorized_by ||
      !body.ship_to
    ) {
      return NextResponse.json(
        { success: false, error: 'Required fields are missing' },
        { status: 400 }
      );
    }

    const payload: Record<string, any> = {
      work_order_number: body.work_order_number,
      client_name: body.client_name,
      job_reference: body.job_reference || null,
      date: body.date,
      delivery_date: body.delivery_date || null,
      products: body.products || [],
      current_status: body.current_status || 'mechanical',
      status_history: body.status_history || [],
      customer_name: body.customer_name || null,
      sales_person: body.sales_person || null,
      mobile_no: body.mobile_no || null,
      phone_no: body.phone_no || null,
      email: body.email || null,
      po_number: body.po_number,
      po_date: body.po_date,
      po_value: body.po_value,
      sales_delivery_date: body.sales_delivery_date,
      shop_drawing_approval: body.shop_drawing_approval ?? false,
      shop_drawing_approval_date: body.shop_drawing_approval_date || null,
      expected_completion_date: body.expected_completion_date || null,
      special_instructions: body.special_instructions || null,
      payment_type: body.payment_type || null,
      prices_include_gst: body.prices_include_gst ?? true,
      gst_percentage: body.gst_percentage ?? 17,
      delivery_method: body.delivery_method || null,
      warranty_period: body.warranty_period || null,
      authorized_by: body.authorized_by,
      subtotal: body.subtotal || 0,
      total_gst: body.total_gst || 0,
      grand_total: body.grand_total || 0,
      ship_to: body.ship_to,
      payment_terms: body.payment_terms || null,
      delivery_terms: body.delivery_terms || null,
      // Documents
      customer_po_copy: body.customer_po_copy || [],
      approved_shop_drawing: body.approved_shop_drawing || [],
      technical_specifications: body.technical_specifications || [],
      quotation_with_final_price: body.quotation_with_final_price || [],
      component_list: body.component_list || [],
    };

    if (body.payment_type_details !== undefined) {
      payload.payment_type_details = body.payment_type_details || null;
    }
    if (body.delivery_method_details !== undefined) {
      payload.delivery_method_details = body.delivery_method_details || null;
    }

    const { data, error } = await supabase
      .from('work_order_sales_orders')
      .insert([payload])
      .select()
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id') || body.id;
    const workOrderNumber =
      searchParams.get('work_order_number') || body.work_order_number;

    if (!id && !workOrderNumber) {
      return NextResponse.json(
        { success: false, error: 'Work order id or work_order_number is required' },
        { status: 400 }
      );
    }

    if (
      !body.client_name ||
      !body.date ||
      !body.po_number ||
      !body.po_date ||
      !body.po_value ||
      !body.sales_delivery_date ||
      !body.authorized_by ||
      !body.ship_to
    ) {
      return NextResponse.json(
        { success: false, error: 'Required fields are missing' },
        { status: 400 }
      );
    }

    // Existing record fetch taake purana status_history preserve ho sake
    let existingQuery = supabase
      .from('work_order_sales_orders')
      .select('id, status_history');

    if (id) {
      existingQuery = existingQuery.eq('id', id);
    } else {
      existingQuery = existingQuery.eq('work_order_number', workOrderNumber);
    }

    const { data: existingRecord, error: fetchError } =
      await existingQuery.maybeSingle();

    if (fetchError) {
      return NextResponse.json(
        { success: false, error: fetchError.message },
        { status: 500 }
      );
    }

    if (!existingRecord) {
      return NextResponse.json(
        { success: false, error: 'Work order not found' },
        { status: 404 }
      );
    }

    const prevHistory = Array.isArray(existingRecord.status_history)
      ? existingRecord.status_history
      : [];
    const newEntries = Array.isArray(body.status_history)
      ? body.status_history
      : [];

    const payload: Record<string, any> = {
      work_order_number: body.work_order_number,
      client_name: body.client_name,
      job_reference: body.job_reference || null,
      date: body.date,
      delivery_date: body.delivery_date || null,
      products: body.products || [],
      current_status: body.current_status || 'mechanical',
      status_history: [...prevHistory, ...newEntries],
      customer_name: body.customer_name || null,
      sales_person: body.sales_person || null,
      mobile_no: body.mobile_no || null,
      phone_no: body.phone_no || null,
      email: body.email || null,
      po_number: body.po_number,
      po_date: body.po_date,
      po_value: body.po_value,
      sales_delivery_date: body.sales_delivery_date,
      shop_drawing_approval: body.shop_drawing_approval ?? false,
      shop_drawing_approval_date: body.shop_drawing_approval_date || null,
      expected_completion_date: body.expected_completion_date || null,
      special_instructions: body.special_instructions || null,
      payment_type: body.payment_type || null,
      prices_include_gst: body.prices_include_gst ?? true,
      gst_percentage: body.gst_percentage ?? 17,
      delivery_method: body.delivery_method || null,
      warranty_period: body.warranty_period || null,
      authorized_by: body.authorized_by,
      subtotal: body.subtotal || 0,
      total_gst: body.total_gst || 0,
      grand_total: body.grand_total || 0,
      ship_to: body.ship_to,
      payment_terms: body.payment_terms || null,
      delivery_terms: body.delivery_terms || null,
      // Documents
      customer_po_copy: body.customer_po_copy || [],
      approved_shop_drawing: body.approved_shop_drawing || [],
      technical_specifications: body.technical_specifications || [],
      quotation_with_final_price: body.quotation_with_final_price || [],
      component_list: body.component_list || [],
    };

    if (body.payment_type_details !== undefined) {
      payload.payment_type_details = body.payment_type_details || null;
    }
    if (body.delivery_method_details !== undefined) {
      payload.delivery_method_details = body.delivery_method_details || null;
    }

    const { data, error } = await supabase
      .from('work_order_sales_orders')
      .update(payload)
      .eq('id', existingRecord.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const workOrderNumber = searchParams.get('work_order_number');

    if (!id && !workOrderNumber) {
      return NextResponse.json(
        { success: false, error: 'Work order id or work_order_number is required' },
        { status: 400 }
      );
    }

    let query = supabase.from('work_order_sales_orders').delete();
    if (id) {
      query = query.eq('id', id);
    } else if (workOrderNumber) {
      query = query.eq('work_order_number', workOrderNumber);
    }

    const { error } = await query;

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
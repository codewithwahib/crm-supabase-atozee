import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'nodejs';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Supabase Storage bucket where all quotation documents are saved
const DOCUMENTS_BUCKET = 'quotation-documents';
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

let bucketReady: Promise<void> | null = null;

// Creates the bucket automatically the first time if it does not exist yet
const ensureBucket = (): Promise<void> => {
  if (!bucketReady) {
    bucketReady = (async () => {
      const { data } = await supabase.storage.getBucket(DOCUMENTS_BUCKET);
      if (data) return;

      const { error } = await supabase.storage.createBucket(DOCUMENTS_BUCKET, {
        public: true,
        fileSizeLimit: MAX_FILE_SIZE,
      });

      if (error && !/already exists/i.test(error.message)) {
        throw new Error(`Storage bucket error: ${error.message}`);
      }
    })().catch((err) => {
      bucketReady = null;
      throw err;
    });
  }
  return bucketReady;
};

const buildQuotationPayload = (body: Record<string, unknown>) => ({
  quotation_id: body.quotation_id,
  reference_no: body.reference_no,
  date: body.date,
  status: body.status || 'Draft',
  revision: (body.revision as string | null) ?? null,
  revision_date: (body.revision_date as string | null) ?? null,
  client: body.client,
  company: body.company || null,
  customer_email: body.customer_email || null,
  customer_phone: body.customer_phone || null,
  address: body.address || null,
  project_name: body.project_name || null,
  subject: body.subject || null,
  sales_person: body.sales_person || null,
  prepared_by: body.prepared_by || null,
  products: body.products || [],
  subtotal: Number(body.subtotal) || 0,
  discount: Number(body.discount) || 0,
  gst_percent: Number(body.gst_percent ?? 18) || 0,
  gst: Number(body.gst) || 0,
  total_price: Number(body.total_price) || 0,
  terms_and_conditions: body.terms_and_conditions || [],
  quotation_attachments: body.quotation_attachments || [],
  drawing_attachments: body.drawing_attachments || [],
  sld_document: body.sld_document || null,
  other_documents: body.other_documents || [],
  notes: body.notes || null,
});

const handleFileUpload = async (req: NextRequest) => {
  const formData = await req.formData();
  const file = formData.get('file');

  if (!file || !(file instanceof File)) {
    return NextResponse.json(
      { success: false, error: 'No file provided' },
      { status: 400 }
    );
  }

  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { success: false, error: `${file.name} is larger than 50 MB` },
      { status: 400 }
    );
  }

  await ensureBucket();

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const safeName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const storagePath = `quotations/${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from(DOCUMENTS_BUCKET)
    .upload(storagePath, buffer, {
      contentType: file.type || 'application/octet-stream',
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json(
      { success: false, error: uploadError.message },
      { status: 500 }
    );
  }

  const { data: publicUrlData } = supabase.storage
    .from(DOCUMENTS_BUCKET)
    .getPublicUrl(storagePath);

  return NextResponse.json({
    success: true,
    name: file.name,
    url: publicUrlData.publicUrl,
    path: storagePath,
  });
};

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('quotations')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Failed to fetch quotations';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get('content-type') || '';
    const action = req.nextUrl.searchParams.get('action');

    if (action === 'upload' || contentType.includes('multipart/form-data')) {
      return await handleFileUpload(req);
    }

    const body = await req.json();

    if (!body.reference_no || !body.client || !body.date) {
      return NextResponse.json(
        { success: false, error: 'Reference No, Client and Date are required' },
        { status: 400 }
      );
    }

    const payload = buildQuotationPayload(body);

    const { data, error } = await supabase
      .from('quotations')
      .insert([payload])
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Failed to process request';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id');
    const body = await req.json();
    const targetId = id || body.id;

    if (!targetId) {
      return NextResponse.json(
        { success: false, error: 'Quotation id is required for update' },
        { status: 400 }
      );
    }

    if (!body.reference_no || !body.client || !body.date) {
      return NextResponse.json(
        { success: false, error: 'Reference No, Client and Date are required' },
        { status: 400 }
      );
    }

    const payload = {
      ...buildQuotationPayload(body),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('quotations')
      .update(payload)
      .eq('id', targetId)
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Failed to update quotation';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id');
    const quotationId = req.nextUrl.searchParams.get('quotation_id');

    if (!id && !quotationId) {
      return NextResponse.json(
        { success: false, error: 'id or quotation_id is required' },
        { status: 400 }
      );
    }

    let query = supabase.from('quotations').delete();
    if (id) {
      query = query.eq('id', id);
    } else if (quotationId) {
      query = query.eq('quotation_id', quotationId);
    }

    const { error } = await query;

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Failed to delete quotation';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

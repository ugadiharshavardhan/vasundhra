import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://caifxloihrcrqtwqpatw.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_KEY) {
  console.error('Missing SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
const BUCKET = 'jewellery-images';

async function syncAllImages() {
  console.log('--- Step 1: Ensure bucket exists and is public ---');
  const { data: buckets } = await supabase.storage.listBuckets();
  const bucket = buckets?.find((b) => b.name === BUCKET);
  if (!bucket) {
    console.log('Creating bucket', BUCKET);
    await supabase.storage.createBucket(BUCKET, { public: true });
  } else if (!bucket.public) {
    console.log('Updating bucket to public');
    await supabase.storage.updateBucket(BUCKET, { public: true });
  }

  console.log('--- Step 2: Upload all local jewellery thumb webp files to Supabase Storage ---');
  const thumbDir = path.resolve('public/photos/web/thumb');
  const files = fs.readdirSync(thumbDir).filter((f) => f.endsWith('.webp'));
  console.log(`Found ${files.length} webp images to upload.`);

  for (const file of files) {
    const filePath = path.join(thumbDir, file);
    const buffer = fs.readFileSync(filePath);

    const { error: upErr } = await supabase.storage
      .from(BUCKET)
      .upload(file, buffer, {
        contentType: 'image/webp',
        upsert: true,
      });

    if (upErr) {
      console.error(`Error uploading ${file}:`, upErr.message);
    } else {
      process.stdout.write(`✓ ${file} `);
    }
  }
  console.log('\nAll webp images uploaded to Supabase Storage.');

  console.log('--- Step 3: Sync founder Neha Anumolu image to Supabase Storage ---');
  try {
    const founderImgUrl = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRZGkbxZNF5Pfz4G_MkeW5O16ukvn8zHNBxQ4z6afeG-A&s=10';
    const res = await fetch(founderImgUrl);
    if (res.ok) {
      const buffer = Buffer.from(await res.arrayBuffer());
      const founderFileName = 'founder_neha_anumolu.jpg';
      const { error: fUpErr } = await supabase.storage
        .from(BUCKET)
        .upload(founderFileName, buffer, {
          contentType: 'image/jpeg',
          upsert: true,
        });
      if (!fUpErr) {
        const { data: { publicUrl: founderPublicUrl } } = supabase.storage
          .from(BUCKET)
          .getPublicUrl(founderFileName);

        await supabase
          .from('founders')
          .update({ image: founderPublicUrl })
          .ilike('name', '%Neha%');
        console.log(`Updated Neha Anumolu image to Supabase Storage: ${founderPublicUrl}`);
      }
    }
  } catch (err) {
    console.error('Founder image sync error:', err.message);
  }

  console.log('--- Step 4: Update jewellery_items in Supabase with Supabase Storage URLs ---');
  const { data: jewelleryRows, error: jErr } = await supabase
    .from('jewellery_items')
    .select('id, image, title');

  if (jErr) {
    console.error('Error reading jewellery_items:', jErr);
  } else {
    for (const row of jewelleryRows) {
      let stem = row.image || '';
      // If it already has .webp or URL, extract stem
      if (stem.includes('supabase.co')) continue;
      if (stem.includes('/')) {
        stem = stem.split('/').pop().replace(/\.webp$/, '');
      }
      stem = stem.replace(/\.webp$/, '');

      const fileName = `${stem}.webp`;
      const { data: { publicUrl } } = supabase.storage
        .from(BUCKET)
        .getPublicUrl(fileName);

      const { error: uErr } = await supabase
        .from('jewellery_items')
        .update({ image: publicUrl })
        .eq('id', row.id);

      if (uErr) console.error(`Failed to update jewellery item ${row.id}:`, uErr.message);
    }
    console.log(`Updated ${jewelleryRows.length} jewellery_items rows to Supabase storage URLs.`);
  }

  console.log('--- Step 5: Update wedding_jewellery_items in Supabase with Supabase Storage URLs ---');
  const { data: weddingRows, error: wErr } = await supabase
    .from('wedding_jewellery_items')
    .select('id, image, title');

  if (wErr) {
    console.error('Error reading wedding_jewellery_items:', wErr);
  } else {
    for (const row of weddingRows) {
      let stem = row.image || '';
      if (stem.includes('supabase.co')) continue;
      if (stem.includes('/')) {
        stem = stem.split('/').pop().replace(/\.webp$/, '');
      }
      stem = stem.replace(/\.webp$/, '');

      const fileName = `${stem}.webp`;
      const { data: { publicUrl } } = supabase.storage
        .from(BUCKET)
        .getPublicUrl(fileName);

      const { error: uErr } = await supabase
        .from('wedding_jewellery_items')
        .update({ image: publicUrl })
        .eq('id', row.id);

      if (uErr) console.error(`Failed to update wedding item ${row.id}:`, uErr.message);
    }
    console.log(`Updated ${weddingRows.length} wedding_jewellery_items rows to Supabase storage URLs.`);
  }

  console.log('=== SYNC COMPLETED SUCCESSFULLY ===');
}

syncAllImages().catch(console.error);

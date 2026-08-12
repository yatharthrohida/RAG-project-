-- Enable the pgvector extension to work with embedding vectors
create extension if not exists vector;

-- Create documents table
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  name text not null,
  file_path text not null,
  created_at timestamptz not null default now()
);

-- Create document_chunks table
create table if not exists public.document_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents(id) on delete cascade,
  content text not null,
  embedding vector(1536)
);

-- Add an HNSW index on the embedding vector column for fast similarity search using cosine distance
create index if not exists document_chunks_embedding_hnsw_idx 
  on public.document_chunks 
  using hnsw (embedding vector_cosine_ops);

-- Foreign key & query helper indexes
create index if not exists document_chunks_document_id_idx 
  on public.document_chunks (document_id);

create index if not exists documents_user_id_idx 
  on public.documents (user_id);

-- Enable Row Level Security (RLS) on both tables
alter table public.documents enable row level security;
alter table public.document_chunks enable row level security;

-- ============================================================================
-- Row Level Security (RLS) Policies for `documents`
-- ============================================================================

create policy "Users can view their own documents"
  on public.documents
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert their own documents"
  on public.documents
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own documents"
  on public.documents
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own documents"
  on public.documents
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- ============================================================================
-- Row Level Security (RLS) Policies for `document_chunks`
-- ============================================================================

create policy "Users can view chunks of their own documents"
  on public.document_chunks
  for select
  to authenticated
  using (
    exists (
      select 1 from public.documents
      where public.documents.id = public.document_chunks.document_id
      and public.documents.user_id = auth.uid()
    )
  );

create policy "Users can insert chunks into their own documents"
  on public.document_chunks
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.documents
      where public.documents.id = public.document_chunks.document_id
      and public.documents.user_id = auth.uid()
    )
  );

create policy "Users can update chunks of their own documents"
  on public.document_chunks
  for update
  to authenticated
  using (
    exists (
      select 1 from public.documents
      where public.documents.id = public.document_chunks.document_id
      and public.documents.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.documents
      where public.documents.id = public.document_chunks.document_id
      and public.documents.user_id = auth.uid()
    )
  );

create policy "Users can delete chunks of their own documents"
  on public.document_chunks
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.documents
      where public.documents.id = public.document_chunks.document_id
      and public.documents.user_id = auth.uid()
    )
  );

-- ============================================================================
-- RPC Helper Function for Vector Similarity Search
-- ============================================================================

create or replace function public.match_document_chunks(
  query_embedding vector(1536),
  match_threshold float default 0.0,
  target_document_id uuid default null
)
returns table (
  id uuid,
  document_id uuid,
  content text,
  similarity float
)
language plpgsql
security invoker
as $$
begin
  return query
  select
    dc.id,
    dc.document_id,
    dc.content,
    (1 - (dc.embedding <=> query_embedding)) as similarity
  from public.document_chunks dc
  where (target_document_id is null or dc.document_id = target_document_id)
    and (1 - (dc.embedding <=> query_embedding)) >= match_threshold
  order by dc.embedding <=> query_embedding
  limit 5;
end;
$$;

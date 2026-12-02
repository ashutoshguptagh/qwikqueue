-- QwikQueue Supabase PostgreSQL Schema
-- Run this in your Supabase SQL Editor

-- 1. Admin Profiles (linked to Supabase Auth users)
CREATE TABLE IF NOT EXISTS public.admin_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    organization_name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Services offered by an organization
CREATE TABLE IF NOT EXISTS public.services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    prefix TEXT NOT NULL DEFAULT 'Q',
    description TEXT,
    organization_name TEXT NOT NULL,
    created_by UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_service_org_name UNIQUE (organization_name, name)
);

-- 3. Queue Tokens
CREATE TABLE IF NOT EXISTS public.queue_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_name TEXT NOT NULL,
    service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
    service_name TEXT NOT NULL,
    organization_name TEXT NOT NULL,
    token_number TEXT NOT NULL,
    token_date DATE NOT NULL DEFAULT CURRENT_DATE,
    status TEXT NOT NULL DEFAULT 'waiting'
        CHECK (status IN ('waiting', 'serving', 'completed', 'skipped')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    -- Prevent duplicate token numbers for the same organization and date
    CONSTRAINT uq_token_org_date_number UNIQUE (organization_name, token_date, token_number)
);

-- Indexes for fast queue lookups and dashboard queries
CREATE INDEX IF NOT EXISTS idx_queue_tokens_org_date_status
    ON public.queue_tokens (organization_name, token_date, status);

CREATE INDEX IF NOT EXISTS idx_queue_tokens_org_date_created
    ON public.queue_tokens (organization_name, token_date, created_at);

CREATE INDEX IF NOT EXISTS idx_services_org_active
    ON public.services (organization_name, is_active);

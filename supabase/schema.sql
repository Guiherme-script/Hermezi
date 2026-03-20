-- ============================================================
-- Hermezi Agency Management System — Supabase Database Schema
-- ============================================================

-- -------------------------------------------------------
-- 0. EXTENSIONS
-- -------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -------------------------------------------------------
-- 1. TABLES
-- -------------------------------------------------------

-- profiles — extends auth.users
CREATE TABLE profiles (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role       TEXT NOT NULL DEFAULT 'client' CHECK (role IN ('admin', 'client')),
  full_name  TEXT,
  phone      TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- clients — CRM data
CREATE TABLE clients (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name           TEXT NOT NULL,
  email          TEXT,
  whatsapp       TEXT,
  instagram      TEXT,
  niche          TEXT CHECK (niche IN ('espiritualidade', 'terapias', 'dev_pessoal', 'coaching', 'outro')),
  followers      INTEGER DEFAULT 0,
  what_they_sell TEXT,
  status         TEXT NOT NULL DEFAULT 'lead' CHECK (status IN ('lead', 'negotiation', 'active', 'finished')),
  notes          TEXT,
  user_id        UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at     TIMESTAMPTZ DEFAULT now(),
  updated_at     TIMESTAMPTZ DEFAULT now()
);

-- projects
CREATE TABLE projects (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name         TEXT NOT NULL,
  client_id    UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  status       TEXT NOT NULL DEFAULT 'briefing' CHECK (status IN ('briefing', 'copy', 'production', 'review', 'delivered')),
  priority     TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'urgent')),
  deadline     DATE,
  description  TEXT,
  kanban_order INTEGER DEFAULT 0,
  created_at   TIMESTAMPTZ DEFAULT now(),
  updated_at   TIMESTAMPTZ DEFAULT now()
);

-- briefings
CREATE TABLE briefings (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id            UUID NOT NULL UNIQUE REFERENCES projects(id) ON DELETE CASCADE,
  creator_name          TEXT,
  creator_artistic_name TEXT,
  instagram             TEXT,
  active_channels       TEXT,
  followers             INTEGER,
  niche                 TEXT,
  what_they_sell        TEXT,
  main_product          TEXT,
  price_range           TEXT,
  revenue               TEXT,
  main_difficulty       TEXT,
  audience              TEXT,
  audience_pain         TEXT,
  audience_language     TEXT,
  objections            TEXT,
  expected_result       TEXT,
  urgency               TEXT,
  launch_date           TEXT,
  "references"          TEXT,
  created_at            TIMESTAMPTZ DEFAULT now(),
  updated_at            TIMESTAMPTZ DEFAULT now()
);

-- checklists
CREATE TABLE checklists (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL UNIQUE REFERENCES projects(id) ON DELETE CASCADE,
  items      JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- project_updates
CREATE TABLE project_updates (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  old_status TEXT,
  new_status TEXT,
  message    TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- -------------------------------------------------------
-- 2. INDEXES ON FOREIGN KEYS
-- -------------------------------------------------------

CREATE INDEX idx_clients_user_id            ON clients(user_id);
CREATE INDEX idx_projects_client_id         ON projects(client_id);
CREATE INDEX idx_briefings_project_id       ON briefings(project_id);
CREATE INDEX idx_checklists_project_id      ON checklists(project_id);
CREATE INDEX idx_project_updates_project_id ON project_updates(project_id);

-- -------------------------------------------------------
-- 3. ENABLE ROW LEVEL SECURITY
-- -------------------------------------------------------

ALTER TABLE profiles        ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients         ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects        ENABLE ROW LEVEL SECURITY;
ALTER TABLE briefings       ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklists      ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_updates ENABLE ROW LEVEL SECURITY;

-- -------------------------------------------------------
-- 4. HELPER: is_admin()
-- -------------------------------------------------------

CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- -------------------------------------------------------
-- 5. RLS POLICIES
-- -------------------------------------------------------

-- ---- profiles ----
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY "Admin full access to profiles"
  ON profiles FOR ALL
  USING (is_admin())
  WITH CHECK (is_admin());

-- ---- clients ----
CREATE POLICY "Admin full access to clients"
  ON clients FOR ALL
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Clients can view own client record"
  ON clients FOR SELECT
  USING (user_id = auth.uid());

-- ---- projects ----
CREATE POLICY "Admin full access to projects"
  ON projects FOR ALL
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Clients can view own projects"
  ON projects FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = projects.client_id
        AND clients.user_id = auth.uid()
    )
  );

-- ---- briefings ----
CREATE POLICY "Admin full access to briefings"
  ON briefings FOR ALL
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Clients can view own briefings"
  ON briefings FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM projects
      JOIN clients ON clients.id = projects.client_id
      WHERE projects.id = briefings.project_id
        AND clients.user_id = auth.uid()
    )
  );

-- ---- checklists ----
CREATE POLICY "Admin full access to checklists"
  ON checklists FOR ALL
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Clients can view own checklists"
  ON checklists FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM projects
      JOIN clients ON clients.id = projects.client_id
      WHERE projects.id = checklists.project_id
        AND clients.user_id = auth.uid()
    )
  );

-- ---- project_updates ----
CREATE POLICY "Admin full access to project_updates"
  ON project_updates FOR ALL
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Clients can view own project_updates"
  ON project_updates FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM projects
      JOIN clients ON clients.id = projects.client_id
      WHERE projects.id = project_updates.project_id
        AND clients.user_id = auth.uid()
    )
  );

-- -------------------------------------------------------
-- 6. TRIGGER: updated_at
-- -------------------------------------------------------

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_clients_updated_at
  BEFORE UPDATE ON clients
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_briefings_updated_at
  BEFORE UPDATE ON briefings
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_checklists_updated_at
  BEFORE UPDATE ON checklists
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- -------------------------------------------------------
-- 7. TRIGGER: auto-create profile on auth.users insert
-- -------------------------------------------------------

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name'),
    NEW.raw_user_meta_data ->> 'avatar_url'
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- -------------------------------------------------------
-- 8. TRIGGER: auto-create default checklist on project insert
-- -------------------------------------------------------

CREATE OR REPLACE FUNCTION handle_new_project_checklist()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.checklists (project_id, items)
  VALUES (
    NEW.id,
    '[
      {
        "category": "copy",
        "label": "Copy",
        "items": [
          { "id": "copy_1", "text": "Headline principal definida", "done": false },
          { "id": "copy_2", "text": "Texto da página de vendas escrito", "done": false },
          { "id": "copy_3", "text": "Sequência de e-mails criada", "done": false },
          { "id": "copy_4", "text": "Scripts de anúncios prontos", "done": false },
          { "id": "copy_5", "text": "CTAs definidos", "done": false },
          { "id": "copy_6", "text": "Copy de WhatsApp/mensagens revisada", "done": false }
        ]
      },
      {
        "category": "paginas",
        "label": "Páginas",
        "items": [
          { "id": "pag_1", "text": "Página de captura criada", "done": false },
          { "id": "pag_2", "text": "Página de vendas criada", "done": false },
          { "id": "pag_3", "text": "Página de obrigado configurada", "done": false },
          { "id": "pag_4", "text": "Página de checkout configurada", "done": false },
          { "id": "pag_5", "text": "Domínio conectado e SSL ativo", "done": false },
          { "id": "pag_6", "text": "Responsividade testada (mobile/desktop)", "done": false }
        ]
      },
      {
        "category": "funil",
        "label": "Funil",
        "items": [
          { "id": "fun_1", "text": "Integração de e-mail marketing configurada", "done": false },
          { "id": "fun_2", "text": "Automações de e-mail ativas", "done": false },
          { "id": "fun_3", "text": "Pixel do Facebook instalado", "done": false },
          { "id": "fun_4", "text": "Google Analytics/Tag Manager configurado", "done": false },
          { "id": "fun_5", "text": "UTMs definidas para campanhas", "done": false },
          { "id": "fun_6", "text": "Teste completo do funil realizado", "done": false }
        ]
      },
      {
        "category": "entrega",
        "label": "Entrega",
        "items": [
          { "id": "ent_1", "text": "Área de membros configurada", "done": false },
          { "id": "ent_2", "text": "Conteúdo do produto enviado/publicado", "done": false },
          { "id": "ent_3", "text": "E-mail de boas-vindas configurado", "done": false },
          { "id": "ent_4", "text": "Acesso de teste verificado", "done": false },
          { "id": "ent_5", "text": "Suporte pós-venda definido", "done": false },
          { "id": "ent_6", "text": "Documentação final entregue ao cliente", "done": false }
        ]
      }
    ]'::jsonb
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_project_created
  AFTER INSERT ON projects
  FOR EACH ROW EXECUTE FUNCTION handle_new_project_checklist();

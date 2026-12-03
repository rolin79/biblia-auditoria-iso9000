-- CreateEnum
CREATE TYPE "normative_type" AS ENUM ('requirement', 'guideline', 'guidance');

-- CreateEnum
CREATE TYPE "edition_status" AS ENUM ('current', 'superseded', 'withdrawn');

-- CreateEnum
CREATE TYPE "validation_status" AS ENUM ('draft', 'source_checked', 'verified', 'rejected');

-- CreateEnum
CREATE TYPE "source_type" AS ENUM ('official_catalog', 'official_obp_toc', 'official_news', 'official_guidance', 'other');

-- CreateEnum
CREATE TYPE "relationship_type" AS ENUM ('related', 'complements', 'prerequisite', 'audited_with');

-- CreateTable
CREATE TABLE "standards" (
    "id" UUID NOT NULL,
    "code" VARCHAR(40) NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "short_name" VARCHAR(40) NOT NULL,
    "description" VARCHAR(600) NOT NULL,
    "normative_type" "normative_type" NOT NULL,
    "sort_order" SMALLINT NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "standards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "standard_editions" (
    "id" UUID NOT NULL,
    "standard_id" UUID NOT NULL,
    "edition_year" SMALLINT NOT NULL,
    "edition_number" SMALLINT NOT NULL,
    "version_label" VARCHAR(60) NOT NULL,
    "publication_date" DATE,
    "status" "edition_status" NOT NULL,
    "is_academic_base" BOOLEAN NOT NULL DEFAULT false,
    "official_url" VARCHAR(500) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "standard_editions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "clauses" (
    "id" UUID NOT NULL,
    "standard_edition_id" UUID NOT NULL,
    "parent_clause_id" UUID,
    "clause_number" VARCHAR(20) NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "description" VARCHAR(600),
    "normative_type" "normative_type" NOT NULL,
    "sort_key" VARCHAR(60) NOT NULL,
    "chapter" SMALLINT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "clauses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_cards" (
    "id" UUID NOT NULL,
    "clause_id" UUID NOT NULL,
    "slug" VARCHAR(120) NOT NULL,
    "title" VARCHAR(160) NOT NULL,
    "control_objective" VARCHAR(220) NOT NULL,
    "audit_procedure" VARCHAR(600) NOT NULL,
    "associated_risk" VARCHAR(220) NOT NULL,
    "validation_status" "validation_status" NOT NULL DEFAULT 'draft',
    "reviewed_by" VARCHAR(120),
    "reviewed_at" TIMESTAMPTZ(3),
    "published_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "audit_cards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evidence_items" (
    "id" UUID NOT NULL,
    "audit_card_id" UUID NOT NULL,
    "description" VARCHAR(300) NOT NULL,
    "sort_order" SMALLINT NOT NULL,

    CONSTRAINT "evidence_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_techniques" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(80) NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "description" VARCHAR(400) NOT NULL,

    CONSTRAINT "audit_techniques_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "card_techniques" (
    "audit_card_id" UUID NOT NULL,
    "technique_id" UUID NOT NULL,

    CONSTRAINT "card_techniques_pkey" PRIMARY KEY ("audit_card_id","technique_id")
);

-- CreateTable
CREATE TABLE "keywords" (
    "id" UUID NOT NULL,
    "name" VARCHAR(80) NOT NULL,
    "normalized_name" VARCHAR(80) NOT NULL,
    "slug" VARCHAR(80) NOT NULL,
    "is_indexed" BOOLEAN NOT NULL DEFAULT false,
    "domain" VARCHAR(20) NOT NULL,

    CONSTRAINT "keywords_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "keyword_aliases" (
    "id" UUID NOT NULL,
    "keyword_id" UUID NOT NULL,
    "alias" VARCHAR(80) NOT NULL,
    "normalized_alias" VARCHAR(80) NOT NULL,

    CONSTRAINT "keyword_aliases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "card_keywords" (
    "audit_card_id" UUID NOT NULL,
    "keyword_id" UUID NOT NULL,

    CONSTRAINT "card_keywords_pkey" PRIMARY KEY ("audit_card_id","keyword_id")
);

-- CreateTable
CREATE TABLE "sources" (
    "id" UUID NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "organization" VARCHAR(120) NOT NULL,
    "url" VARCHAR(500) NOT NULL,
    "source_type" "source_type" NOT NULL,
    "usage_basis" VARCHAR(300) NOT NULL,
    "accessed_at" DATE NOT NULL,

    CONSTRAINT "sources_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "card_sources" (
    "audit_card_id" UUID NOT NULL,
    "source_id" UUID NOT NULL,
    "locator" VARCHAR(160),

    CONSTRAINT "card_sources_pkey" PRIMARY KEY ("audit_card_id","source_id")
);

-- CreateTable
CREATE TABLE "card_relationships" (
    "id" UUID NOT NULL,
    "source_card_id" UUID NOT NULL,
    "target_card_id" UUID NOT NULL,
    "relationship_type" "relationship_type" NOT NULL,
    "justification" VARCHAR(300) NOT NULL,
    "validation_status" "validation_status" NOT NULL DEFAULT 'draft',

    CONSTRAINT "card_relationships_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "normative_updates" (
    "id" UUID NOT NULL,
    "standard_edition_id" UUID NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "summary" VARCHAR(400) NOT NULL,
    "published_on" DATE,
    "transition_note" VARCHAR(400),
    "source_id" UUID NOT NULL,
    "accessed_at" DATE NOT NULL,
    "validation_status" "validation_status" NOT NULL DEFAULT 'draft',
    "sort_order" SMALLINT NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "normative_updates_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "standards_code_key" ON "standards"("code");

-- CreateIndex
CREATE UNIQUE INDEX "standard_editions_standard_id_edition_year_key" ON "standard_editions"("standard_id", "edition_year");

-- CreateIndex
CREATE INDEX "clauses_parent_clause_id_idx" ON "clauses"("parent_clause_id");

-- CreateIndex
CREATE INDEX "clauses_standard_edition_id_chapter_idx" ON "clauses"("standard_edition_id", "chapter");

-- CreateIndex
CREATE UNIQUE INDEX "clauses_standard_edition_id_clause_number_key" ON "clauses"("standard_edition_id", "clause_number");

-- CreateIndex
CREATE UNIQUE INDEX "audit_cards_slug_key" ON "audit_cards"("slug");

-- CreateIndex
CREATE INDEX "audit_cards_clause_id_idx" ON "audit_cards"("clause_id");

-- CreateIndex
CREATE INDEX "audit_cards_validation_status_published_at_idx" ON "audit_cards"("validation_status", "published_at");

-- CreateIndex
CREATE UNIQUE INDEX "evidence_items_audit_card_id_sort_order_key" ON "evidence_items"("audit_card_id", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "audit_techniques_slug_key" ON "audit_techniques"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "audit_techniques_name_key" ON "audit_techniques"("name");

-- CreateIndex
CREATE INDEX "card_techniques_technique_id_idx" ON "card_techniques"("technique_id");

-- CreateIndex
CREATE UNIQUE INDEX "keywords_normalized_name_key" ON "keywords"("normalized_name");

-- CreateIndex
CREATE UNIQUE INDEX "keywords_slug_key" ON "keywords"("slug");

-- CreateIndex
CREATE INDEX "keywords_is_indexed_domain_idx" ON "keywords"("is_indexed", "domain");

-- CreateIndex
CREATE UNIQUE INDEX "keyword_aliases_normalized_alias_key" ON "keyword_aliases"("normalized_alias");

-- CreateIndex
CREATE INDEX "keyword_aliases_keyword_id_idx" ON "keyword_aliases"("keyword_id");

-- CreateIndex
CREATE INDEX "card_keywords_keyword_id_idx" ON "card_keywords"("keyword_id");

-- CreateIndex
CREATE UNIQUE INDEX "sources_url_key" ON "sources"("url");

-- CreateIndex
CREATE INDEX "card_sources_source_id_idx" ON "card_sources"("source_id");

-- CreateIndex
CREATE INDEX "card_relationships_target_card_id_idx" ON "card_relationships"("target_card_id");

-- CreateIndex
CREATE UNIQUE INDEX "card_relationships_source_card_id_target_card_id_relationsh_key" ON "card_relationships"("source_card_id", "target_card_id", "relationship_type");

-- CreateIndex
CREATE UNIQUE INDEX "normative_updates_standard_edition_id_title_key" ON "normative_updates"("standard_edition_id", "title");

-- AddForeignKey
ALTER TABLE "standard_editions" ADD CONSTRAINT "standard_editions_standard_id_fkey" FOREIGN KEY ("standard_id") REFERENCES "standards"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clauses" ADD CONSTRAINT "clauses_standard_edition_id_fkey" FOREIGN KEY ("standard_edition_id") REFERENCES "standard_editions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clauses" ADD CONSTRAINT "clauses_parent_clause_id_fkey" FOREIGN KEY ("parent_clause_id") REFERENCES "clauses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_cards" ADD CONSTRAINT "audit_cards_clause_id_fkey" FOREIGN KEY ("clause_id") REFERENCES "clauses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evidence_items" ADD CONSTRAINT "evidence_items_audit_card_id_fkey" FOREIGN KEY ("audit_card_id") REFERENCES "audit_cards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "card_techniques" ADD CONSTRAINT "card_techniques_audit_card_id_fkey" FOREIGN KEY ("audit_card_id") REFERENCES "audit_cards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "card_techniques" ADD CONSTRAINT "card_techniques_technique_id_fkey" FOREIGN KEY ("technique_id") REFERENCES "audit_techniques"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "keyword_aliases" ADD CONSTRAINT "keyword_aliases_keyword_id_fkey" FOREIGN KEY ("keyword_id") REFERENCES "keywords"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "card_keywords" ADD CONSTRAINT "card_keywords_audit_card_id_fkey" FOREIGN KEY ("audit_card_id") REFERENCES "audit_cards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "card_keywords" ADD CONSTRAINT "card_keywords_keyword_id_fkey" FOREIGN KEY ("keyword_id") REFERENCES "keywords"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "card_sources" ADD CONSTRAINT "card_sources_audit_card_id_fkey" FOREIGN KEY ("audit_card_id") REFERENCES "audit_cards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "card_sources" ADD CONSTRAINT "card_sources_source_id_fkey" FOREIGN KEY ("source_id") REFERENCES "sources"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "card_relationships" ADD CONSTRAINT "card_relationships_source_card_id_fkey" FOREIGN KEY ("source_card_id") REFERENCES "audit_cards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "card_relationships" ADD CONSTRAINT "card_relationships_target_card_id_fkey" FOREIGN KEY ("target_card_id") REFERENCES "audit_cards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "normative_updates" ADD CONSTRAINT "normative_updates_standard_edition_id_fkey" FOREIGN KEY ("standard_edition_id") REFERENCES "standard_editions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "normative_updates" ADD CONSTRAINT "normative_updates_source_id_fkey" FOREIGN KEY ("source_id") REFERENCES "sources"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

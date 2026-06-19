import React, { useState } from 'react';
import { Database, Copy, Check, Info, ShieldAlert, Key, Search, HelpCircle, AlignLeft } from 'lucide-react';

interface ColumnDef {
  name: string;
  type: string;
  constraints: string;
  description: string;
}

interface TableDef {
  name: string;
  description: string;
  columns: ColumnDef[];
  notes?: string;
}

export default function SchemaView() {
  const [copied, setCopied] = useState(false);
  const [selectedTable, setSelectedTable] = useState<string>('users');
  const [searchQuery, setSearchQuery] = useState('');

  const fullSqlScript = `-- DesignDrop Relational Database Architectural Specification
-- Platform: Supabase PostgreSQL (v15+)
-- Contains exact database layout, constraints, indexes, and functional post/membership guard mechanisms.

-- Clear pre-existing schema entities (for fresh environments)
DROP TRIGGER IF EXISTS check_designer_post_eligibility ON posts;
DROP FUNCTION IF EXISTS verify_paid_membership_before_post();
DROP TABLE IF EXISTS comments CASCADE;
DROP TABLE IF EXISTS likes CASCADE;
DROP TABLE IF EXISTS memberships CASCADE;
DROP TABLE IF EXISTS b2b_orders CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS posts CASCADE;
DROP TABLE IF EXISTS users CASCADE;

DROP TYPE IF EXISTS b2b_order_status;
DROP TYPE IF EXISTS membership_status;
DROP TYPE IF EXISTS user_role;

-- Create custom ENUMS for specific security boundaries
CREATE TYPE user_role AS ENUM ('admin', 'designer', 'client');
CREATE TYPE membership_status AS ENUM ('free', 'paid');
CREATE TYPE b2b_order_status AS ENUM ('pending', 'confirmed', 'in_production', 'delivered');

-- 1. USERS TABLE
-- Handles identity registry, access rules, and membership subscription flag states
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'designer',
    membership_status membership_status NOT NULL DEFAULT 'free',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT email_format_check CHECK (email ~* '^[A-Za-z0-9._%-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,4}$')
);

-- 2. POSTS TABLE
-- Designer Portfolio feed. Only creators with positive 'paid' memberships are permitted to submit rows
CREATE TABLE posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL CHECK (image_url ~* '^https?://.+'),
    caption TEXT,
    tags VARCHAR(50)[] DEFAULT '{}',
    likes_count INT NOT NULL DEFAULT 0 CHECK (likes_count >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. PRODUCTS TABLE
-- Commercial items listed by designers for standard physical checkout
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    designer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL CHECK (price >= 0.00),
    image_url TEXT NOT NULL CHECK (image_url ~* '^https?://.+'),
    category VARCHAR(50) NOT NULL,
    stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. B2C CLIENT ORDERS
-- Track standard direct purchases compiled by clients 
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    buyer_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    quantity INT NOT NULL DEFAULT 1 CHECK (quantity > 0),
    total_price DECIMAL(10, 2) NOT NULL CHECK (total_price >= 0.00),
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. B2B ADVANCED CUSTOM APPAREL ORDERS
-- Custom suite matrix cataloguing colorway, fabric, print, and embroidery selections
CREATE TABLE b2b_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    suit_color VARCHAR(50) NOT NULL,
    print_design VARCHAR(100) NOT NULL,
    embroidery_design VARCHAR(100) NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    status b2b_order_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. MEMBERSHIPS TABLE
-- Formal payment logging and billing duration boundaries
CREATE TABLE memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan VARCHAR(50) NOT NULL, -- 'free_tier', 'designer_pro_monthly', 'designer_pro_annual'
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date TIMESTAMP WITH TIME ZONE NOT NULL,
    payment_status VARCHAR(50) NOT NULL, -- 'paid', 'unpaid', 'active'
    CONSTRAINT dates_check CHECK (end_date > start_date)
);

-- 7. LIKES TABLE
-- Stores like indicators. Guarded by a unique composite constraint
CREATE TABLE likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_user_post_like UNIQUE (user_id, post_id)
);

-- 8. COMMENTS TABLE
-- Interaction timeline storing garment critiques
CREATE TABLE comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    content TEXT NOT NULL CHECK (length(trim(content)) > 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- PERFORMANCE METRIC OPTIMIZATIONS (Indexes)
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_posts_user_id ON posts(user_id);
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_orders_buyer_id ON orders(buyer_id);
CREATE INDEX idx_b2b_client_id ON b2b_orders(client_id);
CREATE INDEX idx_memberships_user_id ON memberships(user_id);
CREATE INDEX idx_likes_post_id ON likes(post_id);
CREATE INDEX idx_comments_post_id ON comments(post_id);

-- DATABASE LEVEL SECURITY CONSTRAINT (TRIGGER)
-- Guards posts so only designers with an active 'paid' status can insert portfolio images.
CREATE OR REPLACE FUNCTION verify_paid_membership_before_post()
RETURNS TRIGGER AS $$
DECLARE
    u_membership membership_status;
    u_role user_role;
BEGIN
    SELECT membership_status, role INTO u_membership, u_role FROM users WHERE id = NEW.user_id;
    IF u_role = 'designer' AND u_membership != 'paid' THEN
        RAISE EXCEPTION 'Membership Denied: Designers require active Premium subscriptions to post outfits.';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER check_designer_post_eligibility
BEFORE INSERT ON posts
FOR EACH ROW
EXECUTE FUNCTION verify_paid_membership_before_post();
`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(fullSqlScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const tables: TableDef[] = [
    {
      name: 'users',
      description: 'Central registry of all designers, business clients, and administrators within the ecosystem. Controls access credentials and active membership privileges.',
      columns: [
        { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY DEFAULT gen_random_uuid()', description: 'Unique identification key.' },
        { name: 'name', type: 'VARCHAR(100)', constraints: 'NOT NULL', description: 'Full business name or personal name.' },
        { name: 'email', type: 'VARCHAR(255)', constraints: 'UNIQUE NOT NULL', description: 'User lookup value (guarded by dynamic email validation regex check).' },
        { name: 'password_hash', type: 'VARCHAR(255)', constraints: 'NOT NULL', description: 'Hashed password vector (using bcrypt / Argon2).' },
        { name: 'role', type: 'ENUM (user_role)', constraints: "NOT NULL DEFAULT 'designer'", description: "Differentiates users: 'admin', 'designer', 'client'." },
        { name: 'membership_status', type: 'ENUM (membership_status)', constraints: "NOT NULL DEFAULT 'free'", description: "Drives gatekeepers: 'free' or 'paid'. Only paid designers can list products and post portfolios." },
        { name: 'created_at', type: 'TIMESTAMP WITH TIME zone', constraints: 'DEFAULT CURRENT_TIMESTAMP', description: 'Creation date registry.' },
      ],
      notes: "Email validity is strictly checked with regex: CHECK (email ~* '^[A-Za-z0-9._%-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,4}$')"
    },
    {
      name: 'posts',
      description: 'Creative lookbooks where designers post styling, layout, and collection photographs. Bound in databases by the verify_paid_membership_before_post trigger constraint.',
      columns: [
        { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', description: 'Unique identification key for lookbook entry.' },
        { name: 'user_id', type: 'UUID', constraints: 'REFERENCES users(id) ON DELETE CASCADE', description: 'The publishing designer id.' },
        { name: 'image_url', type: 'TEXT', constraints: 'NOT NULL Check structure', description: 'Lookbook secure photo link hosted on Supabase Storage.' },
        { name: 'caption', type: 'TEXT', constraints: 'NULL allowed', description: 'Art description and list of items.' },
        { name: 'tags', type: 'VARCHAR(50)[]', constraints: "DEFAULT '{}'", description: 'SQL Array format for lightning category lookups.' },
        { name: 'likes_count', type: 'INTEGER', constraints: 'DEFAULT 0  CHECK (likes_count >= 0)', description: 'Cached likes count compiled' },
        { name: 'created_at', type: 'TIMESTAMP WITH TIME zone', constraints: 'DEFAULT CURRENT_TIMESTAMP', description: 'Record insertion time.' }
      ],
      notes: "Guarded by check_designer_post_eligibility DB trigger block ensuring only developers/paid designers post rows."
    },
    {
      name: 'products',
      description: 'Designer boutique outfits available for order. Exclusive to paid accounts.',
      columns: [
        { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', description: 'Product identifier.' },
        { name: 'designer_id', type: 'UUID', constraints: 'REFERENCES users(id) ON DELETE CASCADE', description: 'Publishing merchant designer.' },
        { name: 'title', type: 'VARCHAR(150)', constraints: 'NOT NULL', description: 'Apparel name or style registration.' },
        { name: 'description', type: 'TEXT', constraints: 'NULL allowed', description: 'Materials, fabrics, and fit.' },
        { name: 'price', type: 'DECIMAL(10,2)', constraints: 'NOT NULL CHECK (price >= 0.00)', description: 'Product price tagged.' },
        { name: 'image_url', type: 'TEXT', constraints: 'NOT NULL', description: 'Product image hosted catalog reference.' },
        { name: 'category', type: 'VARCHAR(50)', constraints: 'NOT NULL', description: 'Outfit tags (e.g., Casual, Haute Couture, Suit).' },
        { name: 'stock', type: 'INTEGER', constraints: 'NOT NULL DEFAULT 0 CHECK (stock >= 0)', description: 'Remaining physical inventory count.' },
        { name: 'created_at', type: 'TIMESTAMP WITH TIME zone', constraints: 'DEFAULT CURRENT_TIMESTAMP', description: 'Listing timestamp.' }
      ]
    },
    {
      name: 'orders',
      description: 'B2C Standard transactions made by standard consumers. Bound by restricted deletes to block removing product rows that have orders associated.',
      columns: [
        { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', description: 'Transaction identification token.' },
        { name: 'buyer_id', type: 'UUID', constraints: 'REFERENCES users(id) ON DELETE RESTRICT', description: 'The consumer buying items.' },
        { name: 'product_id', type: 'UUID', constraints: 'REFERENCES products(id) ON DELETE RESTRICT', description: 'The purchased boutique design.' },
        { name: 'quantity', type: 'INTEGER', constraints: 'NOT NULL DEFAULT 1 CHECK (quantity > 0)', description: 'Standard unit purchasing quantity.' },
        { name: 'total_price', type: 'DECIMAL(10,2)', constraints: 'NOT NULL CHECK (total_price >= 0.00)', description: 'Computed amount cached.' },
        { name: 'status', type: 'VARCHAR(50)', constraints: "NOT NULL DEFAULT 'pending'", description: 'Checkout states.' },
        { name: 'created_at', type: 'TIMESTAMP WITH TIME zone', constraints: 'DEFAULT CURRENT_TIMESTAMP', description: 'Purchase session state.' }
      ]
    },
    {
      name: 'b2b_orders',
      description: 'Business suite requests. Hosts the customized requirements (Base Colors, Prints, Embroidery models) for two-piece custom-tailored apparel orders submitted by corporate buyers.',
      columns: [
        { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', description: 'Custom production identifier' },
        { name: 'client_id', type: 'UUID', constraints: 'REFERENCES users(id) ON DELETE RESTRICT', description: 'Corporate client who ordered.' },
        { name: 'suit_color', type: 'VARCHAR(50)', constraints: 'NOT NULL', description: 'Primary chosen suit solid colors (e.g., Charcoal Black, Royal Indigo, Emerald Velvet).' },
        { name: 'print_design', type: 'VARCHAR(100)', constraints: 'NOT NULL', description: 'Applied pattern models (e.g., Barocco Scroll, Classic Pinstripe, Silk Floral Paisley).' },
        { name: 'embroidery_design', type: 'VARCHAR(100)', constraints: 'NOT NULL', description: 'Applied stitch variations (e.g., Gold Brocade Lapel, Silver Crest Cuff, None).' },
        { name: 'quantity', type: 'INTEGER', constraints: 'NOT NULL CHECK (quantity > 0)', description: 'Custom items manufacturing request number.' },
        { name: 'status', type: 'ENUM (b2b_order_status)', constraints: "NOT NULL DEFAULT 'pending'", description: "Manufacturing phases: 'pending', 'confirmed', 'in_production', 'delivered'." },
        { name: 'created_at', type: 'TIMESTAMP WITH TIME zone', constraints: 'DEFAULT CURRENT_TIMESTAMP', description: 'Request submission time.' }
      ],
      notes: "Indexes built over client_id to drive express client dashboards."
    },
    {
      name: 'memberships',
      description: 'Historical plan track for designers, defining lookbook boundaries and unlocking listing capabilities.',
      columns: [
        { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', description: 'Billing entry log token.' },
        { name: 'user_id', type: 'UUID', constraints: 'REFERENCES users(id) ON DELETE CASCADE', description: 'The subscribed user.' },
        { name: 'plan', type: 'VARCHAR(50)', constraints: 'NOT NULL', description: 'Plans: free_tier, designer_pro_monthly, designer_pro_annual.' },
        { name: 'start_date', type: 'TIMESTAMP WITH TIME zone', constraints: 'NOT NULL', description: 'Billing launch timestamp.' },
        { name: 'end_date', type: 'TIMESTAMP WITH TIME zone', constraints: 'NOT NULL', description: 'Billing cycle cut-off.' },
        { name: 'payment_status', type: 'VARCHAR(50)', constraints: 'NOT NULL', description: 'Gateway status (paid, active, unpaid).' }
      ],
      notes: "Constrained on date ranges: CONSTRAINT dates_check CHECK (end_date > start_date)"
    },
    {
      name: 'likes',
      description: 'Registry tracking unique customer portfolio interactions, avoiding multiple clicks per user.',
      columns: [
        { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', description: 'Like identifier.' },
        { name: 'user_id', type: 'UUID', constraints: 'REFERENCES users(id) ON DELETE CASCADE', description: 'Social user id.' },
        { name: 'post_id', type: 'UUID', constraints: 'REFERENCES posts(id) ON DELETE CASCADE', description: 'Likable post card item.' },
        { name: 'created_at', type: 'TIMESTAMP WITH TIME zone', constraints: 'DEFAULT CURRENT_TIMESTAMP', description: 'Pushed date.' }
      ],
      notes: "Enforced unique pairing constraints: CONSTRAINT unique_user_post_like UNIQUE (user_id, post_id)"
    },
    {
      name: 'comments',
      description: 'Discussion strings reflecting portfolio and outfit feedback records.',
      columns: [
        { name: 'id', type: 'UUID', constraints: 'PRIMARY KEY', description: 'Comment reference token.' },
        { name: 'user_id', type: 'UUID', constraints: 'REFERENCES users(id) ON DELETE CASCADE', description: 'Comment author.' },
        { name: 'post_id', type: 'UUID', constraints: 'REFERENCES posts(id) ON DELETE CASCADE', description: 'Associated lookbook story.' },
        { name: 'content', type: 'TEXT', constraints: 'NOT NULL CHECK (length(trim(content)) > 0)', description: 'Feedback review text.' },
        { name: 'created_at', type: 'TIMESTAMP WITH TIME zone', constraints: 'DEFAULT CURRENT_TIMESTAMP', description: 'Creation date.' }
      ]
    }
  ];

  const filteredTables = tables.filter(t => 
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const currentTableData = tables.find(t => t.name === selectedTable);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8" id="postgresql_workbench">
      
      {/* Tables List Panel */}
      <div className="xl:col-span-4 bg-white border border-[#1A1A1A]/10 rounded-none p-6 shadow-none flex flex-col">
        <div className="mb-4">
          <h3 className="font-serif font-bold text-[#1A1A1A] text-lg flex items-center gap-2">
            <Database size={16} className="text-[#1A1A1A]/70" />
            Supabase Schema
          </h3>
          <p className="text-[10px] text-[#1A1A1A]/40 uppercase tracking-widest mt-1">8 Custom PostgreSQL Tables</p>
        </div>
 
        {/* Search */}
        <div className="relative mb-4">
          <Search size={12} className="absolute left-3 top-3 text-[#1A1A1A]/40" />
          <input
            type="text"
            placeholder="Search tables..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs font-mono rounded-none pl-9 pr-3 py-2.5 border border-[#1A1A1A]/10 outline-none focus:border-[#1A1A1A] bg-[#F9F7F2]/40 transition-all text-[#1A1A1A]"
          />
        </div>
 
        <div className="space-y-1.5 overflow-y-auto max-h-[380px] pr-1">
          {filteredTables.map((t) => (
            <button
              key={t.name}
              onClick={() => setSelectedTable(t.name)}
              className={`w-full text-left px-4 py-2.5 rounded-none text-xs font-mono transition-all flex items-center justify-between border ${
                selectedTable === t.name
                  ? 'bg-[#1A1A1A] text-white border-[#1A1A1A] font-bold'
                  : 'hover:bg-[#E5E2DA]/30 text-[#1A1A1A]/85 bg-white border-[#1A1A1A]/5'
              }`}
            >
              <span>{t.name}</span>
              <span className={`text-[9px] px-2 py-0.5 rounded-none font-mono tracking-wider ${
                selectedTable === t.name ? 'bg-[#3A3835] text-stone-200' : 'bg-[#E5E2DA] text-[#1A1A1A]'
              }`}>
                {t.columns.length} cols
              </span>
            </button>
          ))}
        </div>
 
        <div className="mt-5 pt-3 border-t border-[#1A1A1A]/10">
          <button
            onClick={copyToClipboard}
            className="w-full flex items-center justify-center gap-2 text-[10px] uppercase tracking-widest font-bold text-white bg-[#1A1A1A] hover:bg-[#1A1A1A]/90 py-3 rounded-none transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check size={12} className="text-emerald-400" />
                <span className="text-emerald-400">Master SQL Copied!</span>
              </>
            ) : (
              <>
                <Copy size={12} />
                <span>Copy Master SQL Script</span>
              </>
            )}
          </button>
        </div>
      </div>
 
      {/* Selected Table Structure Panel */}
      <div className="xl:col-span-8 bg-white border border-[#1A1A1A]/10 rounded-none p-6 shadow-none flex flex-col">
        {currentTableData ? (
          <div className="flex-1 flex flex-col">
            {/* Table Name and Description */}
            <div className="pb-4 border-b border-[#1A1A1A]/10 mb-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[9px] font-bold uppercase px-2.5 py-1 bg-[#1A1A1A]/5 text-[#1A1A1A]/70 rounded-none">
                  PostgreSQL Collection
                </span>
                {currentTableData.name === 'posts' && (
                  <span className="text-[9px] font-bold uppercase px-2.5 py-1 bg-[#1A1A1A] text-[#F9F7F2] rounded-none flex items-center gap-1.5">
                    <ShieldAlert size={10} />
                    Trigger Enforced
                  </span>
                )}
              </div>
              <h4 className="font-serif font-bold text-[#1A1A1A] text-2xl flex items-center gap-1 mt-2">
                <span className="text-[#1A1A1A]/30 italic font-light">dbo.</span>
                {currentTableData.name}
              </h4>
              <p className="text-xs text-[#1A1A1A]/60 mt-2 leading-relaxed font-sans">{currentTableData.description}</p>
            </div>
 
            {/* Columns Table */}
            <div className="overflow-x-auto border border-[#1A1A1A]/10 rounded-none mb-4">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#E5E2DA]/30 text-[9px] font-bold tracking-widest text-[#1A1A1A]/70 uppercase border-b border-[#1A1A1A]/10">
                    <th className="py-3 px-4">Column</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Constraints</th>
                    <th className="py-3 px-4">Purpose</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1A1A1A]/5 text-xs font-sans">
                  {currentTableData.columns.map((col) => (
                    <tr key={col.name} className="hover:bg-[#F9F7F2]/50">
                      <td className="py-3 px-4 font-mono font-bold text-[#1A1A1A] flex items-center gap-1.5">
                        {col.constraints.includes('PRIMARY KEY') && <Key size={10} className="text-[#1A1A1A]" />}
                        {col.constraints.includes('REFERENCES') && <Database size={10} className="text-[#1A1A1A]/40" />}
                        {col.name}
                      </td>
                      <td className="py-3 px-4 font-mono text-stone-600">{col.type}</td>
                      <td className="py-3 px-4 font-mono text-[#1A1A1A]/60 text-[9px] max-w-[150px] truncate" title={col.constraints}>
                        {col.constraints}
                      </td>
                      <td className="py-3 px-4 text-[#1A1A1A]/80 font-sans leading-normal">{col.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
 
            {/* Note alert */}
            {currentTableData.notes && (
              <div className="p-4 bg-[#E5E2DA]/40 border border-[#1A1A1A]/10 rounded-none flex gap-3 mt-auto text-[#1A1A1A]">
                <Info size={14} className="text-[#1A1A1A]/60 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed font-sans">
                  <strong className="font-bold uppercase tracking-wider text-[9px]">Enforcement safeguarding: </strong>
                  {currentTableData.notes}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="h-full flex items-center justify-center p-12 text-center text-[#1A1A1A]/45 font-sans">
            Please pick a database table from the panel on the left to inspect variables and field rules.
          </div>
        )}
      </div>
    </div>
  );
}

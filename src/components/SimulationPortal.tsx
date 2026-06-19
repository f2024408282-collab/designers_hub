import React, { useState, useEffect } from 'react';
import { 
  Users, User as UserIcon, Plus, Heart, MessageSquare, ShoppingBag, 
  Settings, CheckCircle, Clock, Sparkles, Send, Shield, RefreshCw, 
  TrendingUp, AlertTriangle, HelpCircle, Layers, FileText
} from 'lucide-react';
import { User, Post, Product, Order, B2BOrder, Comment } from '../types';

export default function SimulationPortal() {
  // --- STATE SYSTEM WITH LOCALSTORAGE PRE-LOAD ---
  const [userRole, setUserRole] = useState<'admin' | 'designer' | 'client'>('designer');
  const [membershipStatus, setMembershipStatus] = useState<'free' | 'paid'>('free');
  
  // App simulated lists
  const [posts, setPosts] = useState<Post[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [b2bOrders, setB2bOrders] = useState<B2BOrder[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);

  // Interactive configurations
  const [activeTab, setActiveTab] = useState<'feed' | 'shop' | 'b2b_portal' | 'admin_dashboard'>('feed');
  const [newPostCaption, setNewPostCaption] = useState('');
  const [newPostTags, setNewPostTags] = useState('');
  const [newPostImage, setNewPostImage] = useState('https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=600&auto=format&fit=crop');
  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  // B2B Configurator states
  const [suitColor, setSuitColor] = useState('Royal Indigo Velvet');
  const [printDesign, setPrintDesign] = useState('Minimalist Solid Matte');
  const [embroideryDesign, setEmbroideryDesign] = useState('Gilded Lapel Stitches (Gold Thread)');
  const [suitQuantity, setSuitQuantity] = useState(12);
  const [isB2bSubmitting, setIsB2bSubmitting] = useState(false);

  // New product form states (for paid designers)
  const [showNewProductModal, setShowNewProductModal] = useState(false);
  const [newProductTitle, setNewProductTitle] = useState('');
  const [newProductDesc, setNewProductDesc] = useState('');
  const [newProductPrice, setNewProductPrice] = useState(350);
  const [newProductCategory, setNewProductCategory] = useState('Suits');
  const [newProductStock, setNewProductStock] = useState(15);
  const [newProductImage, setNewProductImage] = useState('https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=600&auto=format&fit=crop');

  // Trigger notice popup state
  const [showSubscriptionGate, setShowSubscriptionGate] = useState(false);

  // Default image presets for designer selection
  const imagePresets = [
    { name: 'Velvet Blazer Duo', url: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=600&auto=format&fit=crop' },
    { name: 'Emerald Silk Evening Suit', url: 'https://images.unsplash.com/photo-1548624149-f7b31d68b31a?q=80&w=600&auto=format&fit=crop' },
    { name: 'Pinstripe Tweed Ensemble', url: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=600&auto=format&fit=crop' },
    { name: 'Camel Trench Coat Suit', url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=600&auto=format&fit=crop' }
  ];

  // --- INITIALIZE BOOTSTRAPPED DATA ---
  useEffect(() => {
    const cachedPosts = localStorage.getItem('dd_posts');
    const cachedProducts = localStorage.getItem('dd_products');
    const cachedOrders = localStorage.getItem('dd_orders');
    const cachedB2b = localStorage.getItem('dd_b2b');
    const cachedComments = localStorage.getItem('dd_comments');

    if (cachedPosts && cachedProducts) {
      setPosts(JSON.parse(cachedPosts));
      setProducts(JSON.parse(cachedProducts));
      setOrders(JSON.parse(cachedOrders || '[]'));
      setB2bOrders(JSON.parse(cachedB2b || '[]'));
      setComments(JSON.parse(cachedComments || '[]'));
    } else {
      // Create defaults
      const defaultPosts: Post[] = [
        {
          id: 'p1',
          user_id: 'u1',
          designer_name: 'Isabella Vucci',
          designer_avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop',
          image_url: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=600&auto=format&fit=crop',
          caption: 'Unveiling the "Indigo Night" double-breasted classic blazer. Fine wool blended with high-grade Italian silk. Custom handwork lining is standard on our 2-piece custom cuts.',
          tags: ['haute-couture', 'double-breasted', 'fall-collection'],
          likes_count: 42,
          comments_count: 2,
          created_at: '2026-06-18 14:30'
        },
        {
          id: 'p2',
          user_id: 'u2',
          designer_name: 'Luka Sterling',
          designer_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop',
          image_url: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=600&auto=format&fit=crop',
          caption: 'Detailed view of the structured shoulders and classic drape of our pinstripe tweed suit. Every cuff has custom monograms stitched inside.',
          tags: ['menswear', 'classic-cut', 'embroidery'],
          likes_count: 18,
          comments_count: 1,
          created_at: '2026-06-19 09:15'
        }
      ];

      const defaultProducts: Product[] = [
        {
          id: 'pr1',
          designer_id: 'u1',
          designer_name: 'Isabella Vucci',
          title: 'Royal Indigo Evening Pantsuit',
          description: 'Luxurious heavy-crepe velvet suit with structured notch lapels, sleek slim-fitting trousers, and gold crest buttons.',
          price: 950.00,
          category: 'Suits',
          image_url: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=600&auto=format&fit=crop',
          stock: 6,
          created_at: '2026-06-15'
        },
        {
          id: 'pr2',
          designer_id: 'u2',
          designer_name: 'Luka Sterling',
          title: 'Emerald Silk Crepe 2-Piece',
          description: 'Vibrant forest emerald silk jacket with flared wrap trouser combo, handmade inner lining patterns.',
          price: 1100.00,
          category: 'Suits',
          image_url: 'https://images.unsplash.com/photo-1548624149-f7b31d68b31a?q=80&w=600&auto=format&fit=crop',
          stock: 4,
          created_at: '2026-06-16'
        },
        {
          id: 'pr3',
          designer_id: 'u1',
          designer_name: 'Isabella Vucci',
          title: 'Camel Cashmere Smart Suit',
          description: 'Lined cashmere jacket with dynamic double waist pockets. Extremely soft double knit structure for autumn.',
          price: 780.00,
          category: 'Coats',
          image_url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=600&auto=format&fit=crop',
          stock: 10,
          created_at: '2026-06-17'
        }
      ];

      const defaultB2b: B2BOrder[] = [
        {
          id: 'b2b-01',
          client_id: 'cl1',
          client_name: 'Harrods Boutique Inc.',
          suit_color: 'Royal Indigo Velvet',
          print_design: 'Minimalist Solid Matte',
          embroidery_design: 'Gilded Lapel Stitches (Gold Thread)',
          quantity: 24,
          status: 'in_production',
          created_at: '2026-06-18 10:00'
        },
        {
          id: 'b2b-02',
          client_id: 'cl2',
          client_name: 'Saks Retail Group',
          suit_color: 'Midnight Tweed Charcoal',
          print_design: 'Sartorial Hairline Pinstripe',
          embroidery_design: 'No Embroidery',
          quantity: 50,
          status: 'confirmed',
          created_at: '2026-06-19 11:30'
        }
      ];

      const defaultComments: Comment[] = [
        {
          id: 'c1',
          user_id: 'u2',
          user_name: 'Luka Sterling',
          post_id: 'p1',
          content: 'The drape of that fabric looks super rigid yet fluid Isabella! Amazing dye selection.',
          created_at: '2026-06-18 15:45'
        },
        {
          id: 'c2',
          user_id: 'cl1',
          user_name: 'Harrods Buying Office',
          post_id: 'p1',
          content: 'Just sent a B2B batch request for a custom variation of this look via the catalog portal!',
          created_at: '2026-06-18 16:10'
        }
      ];

      setPosts(defaultPosts);
      setProducts(defaultProducts);
      setB2bOrders(defaultB2b);
      setComments(defaultComments);

      localStorage.setItem('dd_posts', JSON.stringify(defaultPosts));
      localStorage.setItem('dd_products', JSON.stringify(defaultProducts));
      localStorage.setItem('dd_b2b', JSON.stringify(defaultB2b));
      localStorage.setItem('dd_comments', JSON.stringify(defaultComments));
      localStorage.setItem('dd_orders', JSON.stringify([]));
    }
  }, []);

  // Sync to state to trigger updates
  const updateLocalStorage = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  // --- ROLE AND STATUS LOGIC ---
  const handleRoleChange = (role: 'admin' | 'designer' | 'client') => {
    setUserRole(role);
    if (role === 'admin') {
      setActiveTab('admin_dashboard');
    } else if (role === 'client') {
      setActiveTab('b2b_portal');
    } else {
      setActiveTab('feed');
    }
  };

  // --- HANDLE SUBSCRIBE / UPGRADE ---
  const handleSubscribe = () => {
    setMembershipStatus('paid');
    setShowSubscriptionGate(false);
  };

  // --- INTERACTION: LIKE POST ---
  const handleLikePost = (postId: string) => {
    const updated = posts.map(post => {
      if (post.id === postId) {
        const hasLiked = !post.has_liked;
        return {
          ...post,
          has_liked: hasLiked,
          likes_count: post.likes_count + (hasLiked ? 1 : -1)
        };
      }
      return post;
    });
    setPosts(updated);
    updateLocalStorage('dd_posts', updated);
  };

  // --- INTERACTION: ADD COMMENT ---
  const handleAddComment = (postId: string) => {
    const content = commentInputs[postId];
    if (!content || !content.trim()) return;

    const newComment: Comment = {
      id: `c_${Date.now()}`,
      user_id: userRole === 'designer' ? 'curr_designer' : 'curr_client',
      user_name: userRole === 'designer' ? 'My Designer Studio' : 'Corporate Buyer Account',
      post_id: postId,
      content: content.trim(),
      created_at: 'Just now'
    };

    const updatedComments = [...comments, newComment];
    setComments(updatedComments);
    updateLocalStorage('dd_comments', updatedComments);

    const updatedPosts = posts.map(post => {
      if (post.id === postId) {
        return {
          ...post,
          comments_count: post.comments_count + 1
        };
      }
      return post;
    });
    setPosts(updatedPosts);
    updateLocalStorage('dd_posts', updatedPosts);

    setCommentInputs(prev => ({ ...prev, [postId]: '' }));
  };

  // --- INTERACTION: GUARANTEED DESIGNER TRIGGER POST ---
  const handleOpenPostModal = () => {
    if (membershipStatus !== 'paid') {
      // Trigger guard block!
      setShowSubscriptionGate(true);
      return;
    }
    setShowNewPostModal(true);
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (membershipStatus !== 'paid') {
      setShowSubscriptionGate(true);
      return;
    }

    const tagsArray = newPostTags
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(t => t.length > 0);

    const newPostObj: Post = {
      id: `p_${Date.now()}`,
      user_id: 'curr_designer',
      designer_name: 'My Custom Atelier',
      designer_avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop',
      image_url: newPostImage,
      caption: newPostCaption,
      tags: tagsArray,
      likes_count: 1,
      comments_count: 0,
      created_at: 'Just now'
    };

    const updated = [newPostObj, ...posts];
    setPosts(updated);
    updateLocalStorage('dd_posts', updated);

    // Reset fields
    setNewPostCaption('');
    setNewPostTags('');
    setShowNewPostModal(false);
  };

  // --- INTERACTION: CREATE COMMERCE PRODUCT ---
  const handleOpenProductModal = () => {
    if (membershipStatus !== 'paid') {
      setShowSubscriptionGate(true);
      return;
    }
    setShowNewProductModal(true);
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (membershipStatus !== 'paid') return;

    const newPr: Product = {
      id: `pr_${Date.now()}`,
      designer_id: 'curr_designer',
      designer_name: 'My Custom Atelier',
      title: newProductTitle,
      description: newProductDesc,
      price: newProductPrice,
      category: newProductCategory,
      image_url: newProductImage,
      stock: newProductStock,
      created_at: 'Just now'
    };

    const updated = [newPr, ...products];
    setProducts(updated);
    updateLocalStorage('dd_products', updated);

    setNewProductTitle('');
    setNewProductDesc('');
    setShowNewProductModal(false);
  };

  // --- INTERACTION: COMMERCE BUY DIRECT ---
  const handleBuyProduct = (product: Product) => {
    const newOrd: Order = {
      id: `ord_${Date.now()}`,
      buyer_id: 'cl_curr',
      buyer_name: 'Retail Client Account',
      product_id: product.id,
      product_title: product.title,
      product_image: product.image_url,
      quantity: 1,
      total_price: product.price,
      status: 'pending',
      created_at: 'Just now'
    };

    const updatedOrders = [newOrd, ...orders];
    setOrders(updatedOrders);
    updateLocalStorage('dd_orders', updatedOrders);

    // deduct stock count
    const updatedProducts = products.map(p => {
      if (p.id === product.id) {
        return { ...p, stock: Math.max(0, p.stock - 1) };
      }
      return p;
    });
    setProducts(updatedProducts);
    updateLocalStorage('dd_products', updatedProducts);

    alert(`B2C Purchase Success: 1 unit of "${product.title}" ordered. Details stored in local order schema!`);
  };

  // --- INTERACTION: RE-ROUTE B2B ORDER ---
  const handlePlaceB2bOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setIsB2bSubmitting(true);

    setTimeout(() => {
      const customB2b: B2BOrder = {
        id: `b2b_${Date.now()}`,
        client_id: 'cl_curr',
        client_name: 'My Elite Retail Corp',
        suit_color: suitColor,
        print_design: printDesign,
        embroidery_design: embroideryDesign,
        quantity: suitQuantity,
        status: 'pending',
        created_at: 'Just now'
      };

      const updated = [customB2b, ...b2bOrders];
      setB2bOrders(updated);
      updateLocalStorage('dd_b2b', updated);

      setIsB2bSubmitting(false);
      alert(`B2B Batch Suit Order Success: Added request row of ${suitQuantity} matching customized two-piece outfits to backend processing table.`);
    }, 800);
  };

  // --- INTERACTION: TRANSITION ORDER STATUS (ADMIN ONLY) ---
  const handleUpdateB2bStatus = (orderId: string, newStatus: any) => {
    const updated = b2bOrders.map(o => {
      if (o.id === orderId) {
        return { ...o, status: newStatus };
      }
      return o;
    });
    setB2bOrders(updated);
    updateLocalStorage('dd_b2b', updated);
  };

  // Clear simulated storage and reload
  const handleResetData = () => {
    localStorage.removeItem('dd_posts');
    localStorage.removeItem('dd_products');
    localStorage.removeItem('dd_b2b');
    localStorage.removeItem('dd_comments');
    localStorage.removeItem('dd_orders');
    window.location.reload();
  };

  // Match visual colors to visual CSS circles
  const getColorHex = (name: string) => {
    switch (name) {
      case 'Royal Indigo Velvet': return 'bg-indigo-900 border-indigo-700';
      case 'Forest Emerald Silk': return 'bg-emerald-900 border-emerald-700';
      case 'Midnight Tweed Charcoal': return 'bg-zinc-800 border-zinc-700';
      case 'Classic Camel Cashmere': return 'bg-amber-700 border-amber-600';
      default: return 'bg-slate-900';
    }
  };

  return (
    <div className="flex flex-col h-full bg-white border border-[#1A1A1A]/10 rounded-none overflow-hidden" id="simulation_sandbox">
      {/* Control Rail (Switcher) */}
      <div className="bg-[#1A1A1A] text-white p-5 flex flex-col md:flex-row items-center justify-between gap-4 border-b border-[#1A1A1A]">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-[#F9F7F2] text-[#1A1A1A] rounded-none">
            <Sparkles size={16} className="text-[#1A1A1A] fill-[#1A1A1A]/5" />
          </div>
          <div>
            <h4 className="font-serif font-bold text-base tracking-tight text-[#F9F7F2]">Workspace Sandbox Simulator</h4>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[9px] text-[#F9F7F2]/50 uppercase tracking-widest font-mono">Simulated Role:</span>
              <span className="text-[9px] font-bold px-2 py-0.5 bg-[#F9F7F2]/10 text-white tracking-widest uppercase rounded-none border border-[#F9F7F2]/20">
                {userRole}
              </span>
              <span className={`text-[9px] font-bold px-2 py-0.5 uppercase tracking-widest rounded-none ${
                membershipStatus === 'paid' ? 'bg-[#3A3835] text-stone-200 border border-[#F9F7F2]/10' : 'bg-[#E5E2DA]/10 text-[#F9F7F2]/40'
              }`}>
                {membershipStatus} status
              </span>
            </div>
          </div>
        </div>

        {/* Action switch keys */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => handleRoleChange('designer')}
            className={`px-3.5 py-2 rounded-none text-[10px] uppercase tracking-widest font-bold cursor-pointer transition-all ${
              userRole === 'designer' ? 'bg-[#F9F7F2] text-[#1A1A1A] border border-[#F9F7F2]' : 'bg-[#3A3835] text-[#F9F7F2]/60 hover:text-white border border-transparent'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <UserIcon size={12} />
              <span>Designer Role</span>
            </div>
          </button>
          
          <button
            onClick={() => handleRoleChange('client')}
            className={`px-3.5 py-2 rounded-none text-[10px] uppercase tracking-widest font-bold cursor-pointer transition-all ${
              userRole === 'client' ? 'bg-[#F9F7F2] text-[#1A1A1A] border border-[#F9F7F2]' : 'bg-[#3A3835] text-[#F9F7F2]/60 hover:text-white border border-transparent'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <ShoppingBag size={12} />
              <span>B2B Client Role</span>
            </div>
          </button>

          <button
            onClick={() => handleRoleChange('admin')}
            className={`px-3.5 py-2 rounded-none text-[10px] uppercase tracking-widest font-bold cursor-pointer transition-all ${
              userRole === 'admin' ? 'bg-[#F9F7F2] text-[#1A1A1A] border border-[#F9F7F2]' : 'bg-[#3A3835] text-[#F9F7F2]/60 hover:text-white border border-transparent'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <Shield size={12} />
              <span>System Admin</span>
            </div>
          </button>

          <button 
            type="button"
            onClick={handleResetData}
            title="Clear and reset mock data"
            className="p-2 rounded-none bg-[#3A3835] text-[#F9F7F2]/60 hover:text-[#F9F7F2] hover:bg-[#3A3835]/80 transition-colors cursor-pointer"
          >
            <RefreshCw size={13} />
          </button>
        </div>
      </div>

      {/* Internal Application Header (Representing DesignDrop front-page navigation) */}
      <div className="bg-[#F9F7F2] border-b border-[#1A1A1A]/10 px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="text-xl font-serif font-bold italic tracking-tighter text-[#1A1A1A]">
          DesignDrop.
        </div>

        {/* Dynamic Nav link tabs depending on simulation roles */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {userRole !== 'client' && (
            <button
              onClick={() => setActiveTab('feed')}
              className={`px-4 py-2 text-[10px] uppercase tracking-widest font-bold border transition-colors cursor-pointer ${
                activeTab === 'feed'
                  ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                  : 'bg-white text-[#1A1A1A]/60 border-[#1A1A1A]/10 hover:text-[#1A1A1A] hover:bg-[#1A1A1A]/5'
              }`}
            >
              Atelier Feed
            </button>
          )}

          <button
            onClick={() => setActiveTab('shop')}
            className={`px-4 py-2 text-[10px] uppercase tracking-widest font-bold border transition-colors cursor-pointer ${
              activeTab === 'shop'
                ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                : 'bg-white text-[#1A1A1A]/60 border-[#1A1A1A]/10 hover:text-[#1A1A1A] hover:bg-[#1A1A1A]/5'
            }`}
          >
            Designer Boutique
          </button>

          <button
            onClick={() => setActiveTab('b2b_portal')}
            className={`px-4 py-2 text-[10px] uppercase tracking-widest font-bold border transition-colors cursor-pointer ${
              activeTab === 'b2b_portal'
                ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                : 'bg-white text-[#1A1A1A]/60 border-[#1A1A1A]/10 hover:text-[#1A1A1A] hover:bg-[#1A1A1A]/5'
            }`}
          >
            B2B Suit Portal
          </button>

          {userRole === 'admin' && (
            <button
              onClick={() => setActiveTab('admin_dashboard')}
              className={`px-4 py-2 text-[10px] uppercase tracking-widest font-bold border transition-colors cursor-pointer ${
                activeTab === 'admin_dashboard'
                  ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]'
                  : 'bg-white text-[#1A1A1A]/60 border-[#1A1A1A]/10 hover:text-[#1A1A1A] hover:bg-[#1A1A1A]/5'
              }`}
            >
              Order Operations
            </button>
          )}
        </div>

        {/* Simulated Plan widget */}
        {userRole === 'designer' && (
          <div className="text-right flex items-center gap-2">
            <span className="text-[9px] uppercase tracking-widest font-bold px-2.5 py-1.5 bg-[#E5E2DA] text-[#1A1A1A] border border-[#1A1A1A]/10 rounded-none font-mono">
              {membershipStatus === 'free' ? 'Free-Tier' : 'Pro Premium'}
            </span>
            {membershipStatus === 'free' && (
              <button
                onClick={() => setShowSubscriptionGate(true)}
                className="text-[9px] bg-[#1A1A1A] hover:bg-[#E5E2DA] hover:text-[#1A1A1A] text-white font-bold py-1.5 px-3 rounded-none uppercase tracking-widest border border-[#1A1A1A] transition-colors cursor-pointer"
              >
                Upgrade Plan
              </button>
            )}
          </div>
        )}
      </div>

      {/* Simulator Content Area */}
      <div className="p-5 flex-1 overflow-y-auto max-h-[500px] scrollbar-thin">

        {/* 1. ATELIER FEED TAB */}
        {activeTab === 'feed' && (
          <div className="max-w-2xl mx-auto space-y-6 suit-primary-fade">
            {/* Simulation Context Warning */}
            <div className="bg-[#E5E2DA]/30 border border-[#1A1A1A]/10 p-5 rounded-none flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <HelpCircle size={15} className="text-[#1A1A1A]/60 shrink-0" />
                <p className="text-xs text-[#1A1A1A]/80 font-sans leading-relaxed">
                  <strong>Constraint Check:</strong> Only paid designers are authorized by the PostgreSQL database triggers to post lookbooks here. Adjust parameters using the role switcher above to test permissions.
                </p>
              </div>
              <button
                onClick={handleOpenPostModal}
                className="flex items-center gap-2 bg-[#1A1A1A] hover:bg-[#E5E2DA] hover:text-[#1A1A1A] text-white text-[10px] uppercase tracking-widest font-bold py-2.5 px-4 rounded-none transition-colors cursor-pointer shrink-0 border border-[#1A1A1A]"
              >
                <Plus size={12} />
                <span>Create Post</span>
              </button>
            </div>

            {/* List Feed */}
            {posts.map(post => {
              const postComments = comments.filter(c => c.post_id === post.id);
              return (
                <div key={post.id} className="bg-white border border-[#1A1A1A]/10 rounded-none shadow-none overflow-hidden flex flex-col">
                  {/* Post Top Card info */}
                  <div className="p-4 border-b border-[#1A1A1A]/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img 
                        src={post.designer_avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop'} 
                        alt="designer avatar"
                        className="w-9 h-9 rounded-none object-cover border border-[#1A1A1A]/10"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <h4 className="text-xs font-bold text-[#1A1A1A]">{post.designer_name}</h4>
                        <span className="text-[9px] text-[#1A1A1A]/55 font-mono flex items-center gap-1.5 mt-0.5 uppercase tracking-wider">
                          <CheckCircle size={10} className="text-[#1A1A1A]" />
                          Verified Member • {post.created_at}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Caption */}
                  <div className="p-5 pt-4 pb-3 text-xs text-[#1A1A1A]/80 font-sans">
                    <p className="leading-relaxed font-serif text-sm text-[#1A1A1A]">{post.caption}</p>
                    {post.tags.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap mt-3">
                        {post.tags.map(t => (
                          <span key={t} className="text-[9px] px-2.5 py-0.5 bg-[#E5E2DA]/40 text-[#1A1A1A] font-mono rounded-none border border-[#1A1A1A]/5">
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Photo attachment */}
                  <div className="relative aspect-video w-full bg-slate-100">
                    <img 
                      src={post.image_url} 
                      alt="styled outfit collection photo" 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  {/* Footer Stats buttons */}
                  <div className="p-4 bg-[#F9F7F2]/40 border-t border-b border-[#1A1A1A]/10 flex items-center justify-between">
                    <div className="flex items-center gap-5">
                      {/* Like button */}
                      <button
                        onClick={() => handleLikePost(post.id)}
                        className={`flex items-center gap-1.5 text-[11px] font-mono tracking-widest uppercase font-bold cursor-pointer transition-colors ${
                          post.has_liked ? 'text-red-500' : 'text-[#1A1A1A]/60 hover:text-[#1A1A1A]'
                        }`}
                      >
                        <Heart size={14} className={post.has_liked ? 'fill-red-500' : ''} />
                        <span>{post.likes_count} Likes</span>
                      </button>

                      {/* Comments count indicator */}
                      <div className="flex items-center gap-1.5 text-[11px] font-mono tracking-widest uppercase font-normal text-[#1A1A1A]/60 font-bold">
                        <MessageSquare size={14} />
                        <span>{postComments.length} Comments</span>
                      </div>
                    </div>
                  </div>

                  {/* Comments List */}
                  <div className="bg-[#F9F7F2]/20 p-5 space-y-4">
                    {postComments.length > 0 ? (
                      <div className="space-y-3.5">
                        {postComments.map(c => (
                          <div key={c.id} className="text-[11px] font-sans flex gap-2.5 leading-relaxed border-l-2 border-[#1A1A1A]/15 pl-3">
                            <span className="font-bold text-[#1A1A1A] shrink-0 font-mono uppercase tracking-wider text-[10px]">{c.user_name}</span>
                            <span className="text-[#1A1A1A]/80">{c.content}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-[9px] text-[#1A1A1A]/40 font-mono uppercase tracking-wider italic">No developer comments written.</div>
                    )}

                    {/* Add Comment Input */}
                    <div className="flex items-center gap-2 mt-3 pt-3 border-t border-[#1A1A1A]/10">
                      <input
                        type="text"
                        placeholder="Add professional review comment..."
                        value={commentInputs[post.id] || ''}
                        onChange={(e) => setCommentInputs(prev => ({ ...prev, [post.id]: e.target.value }))}
                        className="flex-1 text-xs font-sans rounded-none border border-[#1A1A1A]/10 px-3 py-2 bg-white outline-none focus:border-[#1A1A1A] transition-all"
                      />
                      <button
                        onClick={() => handleAddComment(post.id)}
                        className="p-2 bg-[#1A1A1A] text-[#F9F7F2] rounded-none hover:bg-[#E5E2DA] hover:text-[#1A1A1A] border border-[#1A1A1A] transition-colors cursor-pointer"
                      >
                        <Send size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 2. DESIGNER BOUTIQUE TAB */}
        {activeTab === 'shop' && (
          <div className="space-y-6 suit-primary-fade">
            <div className="bg-[#E5E2DA]/30 border border-[#1A1A1A]/10 p-5 rounded-none flex items-center justify-between">
              <div>
                <h4 className="text-sm font-serif font-bold text-[#1A1A1A] tracking-tight">E-Commerce Garment Shop</h4>
                <p className="text-xs text-[#1A1A1A]/60 mt-0.5">Explore clothing boutique, simulate checkout transactions, and list items.</p>
              </div>
              <button
                onClick={handleOpenProductModal}
                className="flex items-center gap-2 bg-[#1A1A1A] hover:bg-[#E5E2DA] hover:text-[#1A1A1A] text-white text-[10px] uppercase tracking-widest font-bold px-4 py-2.5 rounded-none transition-colors border border-[#1A1A1A] cursor-pointer"
              >
                <Plus size={12} />
                <span>Upload Product</span>
              </button>
            </div>

            {/* Grid of items */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {products.map(product => (
                <div key={product.id} className="bg-white border border-[#1A1A1A]/10 rounded-none shadow-none flex flex-col overflow-hidden">
                  <div className="aspect-square bg-[#F9F7F2]/50 overflow-hidden relative">
                    <img 
                      src={product.image_url} 
                      alt={product.title} 
                      className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-500" 
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="text-[9px] font-mono font-semibold bg-white text-[#1A1A1A] px-2.5 py-1 border border-[#1A1A1A] uppercase tracking-wider">
                        {product.category}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col bg-white">
                    <div className="text-[9px] text-[#1A1A1A]/55 font-mono font-bold uppercase tracking-widest mb-1">
                      By {product.designer_name}
                    </div>
                    <h4 className="font-serif font-bold text-[#1A1A1A] text-sm tracking-tight">{product.title}</h4>
                    <p className="text-xs text-[#1A1A1A]/60 mt-2 lines-2 flex-1 font-sans">{product.description}</p>
                    
                    <div className="flex items-center justify-between mt-4">
                      <div className="text-sm font-bold text-[#1A1A1A] font-mono">
                        ${product.price.toFixed(2)}
                      </div>
                      <div className="text-[9px] tracking-wider uppercase font-mono text-[#1A1A1A]/50 font-bold">
                        {product.stock > 0 ? `${product.stock} units left` : 'Out of Stock'}
                      </div>
                    </div>

                    <button
                      onClick={() => handleBuyProduct(product)}
                      disabled={product.stock === 0}
                      className={`w-full mt-4 text-[10px] uppercase tracking-widest font-sans font-bold text-center py-3 rounded-none border transition-colors cursor-pointer ${
                        product.stock > 0
                          ? 'bg-[#1A1A1A] hover:bg-white text-white hover:text-[#1A1A1A] border-[#1A1A1A]'
                          : 'bg-[#E5E2DA]/30 text-[#1A1A1A]/30 border-transparent cursor-not-allowed'
                      }`}
                    >
                      Buy Direct Unit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. B2B SUIT PORTAL TAB */}
        {activeTab === 'b2b_portal' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 suit-primary-fade">
            
            {/* Left Hand: Suit Model Builder Visual Customizer */}
            <div className="lg:col-span-7 bg-white border border-[#1A1A1A]/10 rounded-none p-6 shadow-none flex flex-col justify-between">
              <div>
                <h3 className="font-serif font-bold text-[#1A1A1A] text-base flex items-center gap-2 tracking-tight">
                  <Layers size={16} className="text-[#1A1A1A]" />
                  Custom 2-Piece Suit Configurator
                </h3>
                <p className="text-xs text-[#1A1A1A]/60 mt-1">Specify custom manufacturing batch suit specs to feed database orders directly.</p>
              </div>

              {/* Dynamic Interactive Render Canvas */}
              <div className="my-6 p-6 bg-[#F9F7F2]/60 rounded-none border border-[#1A1A1A]/10 flex flex-col items-center justify-center min-h-[260px] relative">
                
                {/* Simulated suit drawing using overlapping styled div panels */}
                <div className="relative w-44 h-56 flex flex-col items-center justify-center">
                  
                  {/* Suit Blazer Core Layer */}
                  <div className={`w-36 h-36 rounded-none transition-all duration-300 relative shadow-none border border-black/10 flex flex-col items-center justify-between p-2.5 capitalize ${getColorHex(suitColor)}`}>
                    
                    {/* Pattern Overlay indicators */}
                    <div className="absolute inset-0 opacity-15 overflow-hidden flex flex-wrap items-center justify-center gap-1 pointer-events-none">
                      {printDesign.includes('Pinstripe') ? (
                        Array.from({ length: 15 }).map((_, i) => (
                          <div key={i} className="w-0.5 h-full bg-white mx-0.5 shrink-0" />
                        ))
                      ) : printDesign.includes('Scroll') ? (
                        <span className="text-[10px] font-serif uppercase tracking-widest leading-none rotate-45 select-none text-white whitespace-pre">★ BROCADE ★</span>
                      ) : printDesign.includes('Floral') ? (
                        <span className="text-[9px] font-sans italic rotate-12 select-none text-white whitespace-pre-line text-center">❦ bespoke ❦ custom</span>
                      ) : null}
                    </div>

                    {/* Suit collar lapels */}
                    <div className="absolute top-0 w-16 h-14 border-b border-[#F9F7F2]/30 bg-black/10 origin-center scale-x-110 flex items-center justify-center">
                      {/* Embroidery indicators stitches */}
                      {!embroideryDesign.includes('No') && (
                        <div className="absolute top-0 w-full h-0.5 border-t border-dashed border-white/40" />
                      )}
                    </div>

                    {/* Gilded stitch cuffs check */}
                    <div className="flex-1" />
                    <div className="w-full flex justify-between px-1.5 mb-1 z-10">
                      <div className={`w-7 h-5 border-t border-slate-100/10 shadow-inner ${embroideryDesign.includes('Cuff') ? 'bg-amber-500' : 'bg-black/20'}`} />
                      <div className={`w-7 h-5 border-t border-slate-100/10 shadow-inner ${embroideryDesign.includes('Cuff') ? 'bg-amber-500' : 'bg-black/20'}`} />
                    </div>
                  </div>

                  {/* Matching tailored bottom Trouser Layer */}
                  <div className="w-24 h-24 flex gap-5 mt-1 pointer-events-none select-none">
                    <div className={`w-9 h-full border-t border-[#1A1A1A]/10 transition-all duration-300 relative shadow-none ${getColorHex(suitColor)}`}>
                      {printDesign.includes('Pinstripe') && <div className="absolute top-0 left-1/2 w-0.5 h-full bg-white/20 -translate-x-1/2" />}
                    </div>
                    <div className={`w-9 h-full border-t border-[#1A1A1A]/10 transition-all duration-300 relative shadow-none ${getColorHex(suitColor)}`}>
                      {printDesign.includes('Pinstripe') && <div className="absolute top-0 left-1/2 w-0.5 h-full bg-white/20 -translate-x-1/2" />}
                    </div>
                  </div>

                  {/* Aesthetic badge overlay detailing the build state */}
                  <div className="absolute bottom-1 bg-[#1A1A1A] border border-[#1A1A1A] text-[9px] tracking-widest text-[#F9F7F2] px-3.5 py-1 rounded-none font-mono font-bold">
                    SPECS LOCKED
                  </div>
                </div>

                {/* Specs metadata cards */}
                <div className="mt-4 text-center">
                  <div className="text-xs font-bold text-[#1A1A1A] font-serif">{suitColor} Suite</div>
                  <div className="text-[10px] text-[#1A1A1A]/60 font-mono mt-1">{printDesign} • {embroideryDesign}</div>
                </div>
              </div>

              {/* Warnings details */}
              <div className="p-4 bg-[#E5E2DA]/30 border border-[#1A1A1A]/10 rounded-none flex gap-3 text-[#1A1A1A]/80">
                <AlertTriangle size={15} className="text-[#1A1A1A]/80 shrink-0 mt-0.5" />
                <p className="text-[11px] font-sans leading-relaxed">
                  <strong>Database Integrity constraint:</strong> Minimal corporate manufacturing batch size is <strong>10 units</strong>. Custom suit parameters validate on foreign key checks upon save.
                </p>
              </div>
            </div>

            {/* Right Hand: Suit Configurator Forms Customizer */}
            <form onSubmit={handlePlaceB2bOrder} className="lg:col-span-5 bg-white border border-[#1A1A1A]/10 rounded-none p-6 shadow-none flex flex-col justify-between">
              <div className="space-y-4">
                <h4 className="text-xs font-mono font-bold text-[#1A1A1A] uppercase tracking-wider pb-3 border-b border-[#1A1A1A]/10">Configure Dimensions & Submit</h4>
                
                {/* 1. Base Suit Color selection */}
                <div>
                  <label className="block text-[10px] font-bold text-[#1A1A1A]/60 uppercase tracking-widest mb-2.5">Base Fabric Suit Color</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['Royal Indigo Velvet', 'Forest Emerald Silk', 'Midnight Tweed Charcoal', 'Classic Camel Cashmere'].map(colName => (
                      <button
                        key={colName}
                        type="button"
                        onClick={() => setSuitColor(colName)}
                        className={`px-3 py-2 text-xs rounded-none border text-left flex items-center gap-2 cursor-pointer transition-all ${
                          suitColor === colName 
                            ? 'border-[#1A1A1A] bg-[#F9F7F2]/80 text-[#1A1A1A] font-bold' 
                            : 'border-[#1A1A1A]/10 text-[#1A1A1A]/60 hover:bg-[#F9F7F2]/30'
                        }`}
                      >
                        <span className={`w-3 h-3 rounded-full shrink-0 border ${getColorHex(colName)}`} />
                        <span className="truncate">{colName.split(' ')[1] || colName}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Print selection */}
                <div>
                  <label className="block text-[10px] font-bold text-[#1A1A1A]/60 uppercase tracking-widest mb-1.5">Print Motif Layer</label>
                  <select
                    value={printDesign}
                    onChange={(e) => setPrintDesign(e.target.value)}
                    className="w-full text-xs font-sans rounded-none border border-[#1A1A1A]/10 px-3 py-2.5 bg-white select-none focus:border-[#1A1A1A] outline-none transition-all"
                  >
                    <option value="Minimalist Solid Matte">Minimalist Solid Matte</option>
                    <option value="Sartorial Hairline Pinstripe">Sartorial Hairline Pinstripe</option>
                    <option value="Barocco Scroll Motif">Barocco Scroll Motif</option>
                    <option value="Silk Floral Paisley">Silk Floral Paisley</option>
                  </select>
                </div>

                {/* 3. Embroidery trims selection */}
                <div>
                  <label className="block text-[10px] font-bold text-[#1A1A1A]/60 uppercase tracking-widest mb-1.5">Bespoke Embroidery Trim</label>
                  <select
                    value={embroideryDesign}
                    onChange={(e) => setEmbroideryDesign(e.target.value)}
                    className="w-full text-xs font-sans rounded-none border border-[#1A1A1A]/10 px-3 py-2.5 bg-white select-none focus:border-[#1A1A1A] outline-none transition-all"
                  >
                    <option value="Gilded Lapel Stitches (Gold Thread)">Gilded Lapel Stitches (Gold Thread)</option>
                    <option value="Silver Crest Monogram Cuffs">Silver Crest Monogram Cuffs</option>
                    <option value="Chantilly Lace Outlines">Chantilly Lace Outlines</option>
                    <option value="No Embroidery">No Embroidery</option>
                  </select>
                </div>

                {/* 4. Batch quantity slider */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[10px] font-bold text-[#1A1A1A]/60 uppercase tracking-widest">Order Batch Quantity</label>
                    <span className="text-xs font-mono font-bold bg-[#1A1A1A] text-[#F9F7F2] px-2.5 py-0.5 rounded-none">
                      {suitQuantity} units
                    </span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="150"
                    step="1"
                    value={suitQuantity}
                    onChange={(e) => setSuitQuantity(parseInt(e.target.value))}
                    className="w-full accent-[#1A1A1A] mt-2 cursor-pointer"
                  />
                  <div className="flex justify-between items-center text-[9px] text-[#1A1A1A]/40 font-mono mt-1">
                    <span>10 item min</span>
                    <span>150 item max</span>
                  </div>
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={isB2bSubmitting}
                className="w-full mt-6 bg-[#1A1A1A] border border-[#1A1A1A] text-[#F9F7F2] hover:bg-white hover:text-[#1A1A1A] font-sans font-bold text-[10px] uppercase tracking-widest py-3.5 rounded-none transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-none"
              >
                {isB2bSubmitting ? (
                  <>
                    <RefreshCw size={12} className="animate-spin" />
                    <span>Adding to schema...</span>
                  </>
                ) : (
                  <>
                    <Plus size={12} />
                    <span>Submit Corporate B2B Suit batch</span>
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* 4. OPERATIONS/ADMIN COUPLING DASHBOARD */}
        {activeTab === 'admin_dashboard' && (
          <div className="space-y-6 suit-primary-fade">
            
            {/* Dynamic statistics tiles */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
              <div className="bg-white border border-[#1A1A1A]/10 rounded-none p-5 shadow-none">
                <div className="text-[9px] font-bold text-[#1A1A1A]/55 tracking-widest uppercase font-mono">Members Joined</div>
                <div className="text-2xl font-bold text-[#1A1A1A] mt-2 font-mono">152</div>
                <div className="text-[9px] text-[#1A1A1A]/70 font-semibold mt-1.5 flex items-center gap-1 font-sans">
                  <TrendingUp size={11} />
                  <span>+12.8% monthly target</span>
                </div>
              </div>

              <div className="bg-white border border-[#1A1A1A]/10 rounded-none p-5 shadow-none">
                <div className="text-[9px] font-bold text-[#1A1A1A]/55 tracking-widest uppercase font-mono">Simulated Lookbooks</div>
                <div className="text-2xl font-bold text-[#1A1A1A] mt-2 font-mono">{posts.length}</div>
                <div className="text-[9px] text-[#1A1A1A]/50 mt-1.5 font-sans">Guarded by subscription constraint</div>
              </div>

              <div className="bg-white border border-[#1A1A1A]/10 rounded-none p-5 shadow-none">
                <div className="text-[9px] font-bold text-[#1A1A1A]/55 tracking-widest uppercase font-mono">Direct Orders (B2C)</div>
                <div className="text-2xl font-bold text-[#1A1A1A] mt-2 font-mono">{orders.length}</div>
                <div className="text-[9px] text-[#1A1A1A]/50 mt-1.5 font-sans">Simulated retail look checkouts</div>
              </div>

              <div className="bg-white border border-[#1A1A1A]/10 rounded-none p-5 shadow-none">
                <div className="text-[9px] font-bold text-[#1A1A1A]/55 tracking-widest uppercase font-mono">Active Production Line</div>
                <div className="text-2xl font-bold text-[#1A1A1A] mt-2 font-mono">
                  {b2bOrders.reduce((sum, o) => sum + o.quantity, 0)}
                </div>
                <div className="text-[9px] text-[#1A1A1A]/50 mt-1.5 font-sans">B2B Custom apparel outfits row count</div>
              </div>
            </div>

            {/* B2B Suit custom orders list with state transition control */}
            <div className="bg-white border border-[#1A1A1A]/10 rounded-none p-6 shadow-none">
              <div className="flex items-center justify-between pb-4 border-b border-[#1A1A1A]/10 mb-5 font-sans">
                <div>
                  <h4 className="font-serif font-bold text-[#1A1A1A] text-sm tracking-tight">PostgreSQL Custom Suit Order Pipeline</h4>
                  <p className="text-xs text-[#1A1A1A]/60 mt-0.5">Admin operations workspace: Toggle enum values directly in the simulated order stream</p>
                </div>
              </div>

              <div className="overflow-x-auto border border-[#1A1A1A]/10 rounded-none">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F9F7F2] font-semibold text-[#1A1A1A] border-b border-[#1A1A1A]/10 uppercase tracking-widest font-mono">
                    <tr>
                      <th className="py-3 px-4 text-[9px]">Client / Buyer Name</th>
                      <th className="py-3 px-4 text-[9px]">Suit Color Specification</th>
                      <th className="py-3 px-4 text-[9px]">Custom Fabric Specs</th>
                      <th className="py-3 px-4 text-[9px]">Batch Qty</th>
                      <th className="py-3 px-4 text-[9px]">Status Control</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1A1A1A]/5 font-sans bg-white">
                    {b2bOrders.length > 0 ? (
                      b2bOrders.map(order => (
                        <tr key={order.id} className="hover:bg-[#F9F7F2]/40 transition-colors">
                          <td className="py-3.5 px-4 font-bold text-[#1A1A1A]">{order.client_name}</td>
                          <td className="py-3.5 px-4">
                            <span className="flex items-center gap-1.5 font-mono text-[10px] text-[#1A1A1A]/80">
                              <span className={`w-2 h-2 rounded-full border ${getColorHex(order.suit_color)}`} />
                              {order.suit_color.split(' ')[1] || order.suit_color}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="text-[#1A1A1A]/60 text-[9px] leading-relaxed font-mono">
                              <div><strong>Pattern:</strong> {order.print_design}</div>
                              <div><strong>Stitch:</strong> {order.embroidery_design}</div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-mono font-bold text-[#1A1A1A] text-xs">
                            {order.quantity} units
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center select-none">
                              <select
                                value={order.status}
                                onChange={(e) => handleUpdateB2bStatus(order.id, e.target.value)}
                                className={`text-[9px] uppercase tracking-widest font-bold rounded-none border px-2.5 py-1.5 outline-none transition-colors cursor-pointer ${
                                  order.status === 'pending' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                                  order.status === 'confirmed' ? 'bg-blue-50 text-indigo-800 border-indigo-200' :
                                  order.status === 'in_production' ? 'bg-purple-50 text-purple-800 border-purple-200' :
                                  'bg-emerald-50 text-emerald-800 border-emerald-200'
                                }`}
                              >
                                <option value="pending">Pending</option>
                                <option value="confirmed">Confirmed</option>
                                <option value="in_production">In Production</option>
                                <option value="delivered">Delivered</option>
                              </select>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="py-10 text-center text-[#1A1A1A]/40 font-mono italic">
                          No corporate B2B requests stored in current session state.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* --- TRIGGER SUBSCRIPTION LIMIT NOTIFICATION GATE MODAL --- */}
      {showSubscriptionGate && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full border border-slate-100 shadow-2xl relative font-sans flex flex-col">
            
            {/* Visual Header */}
            <div className="w-14 h-14 bg-amber-50 rounded-full flex items-center justify-center mb-5 border border-amber-100 self-center">
              <Sparkles className="text-amber-600 animate-spin" size={26} />
            </div>

            <h3 className="text-lg font-bold text-slate-900 text-center font-sans tracking-tight">
              DesignDrop Premium Guard Active
            </h3>
            <p className="text-xs text-slate-500 text-center mt-2 leading-relaxed">
              Our PostgreSQL DB trigger <code>verify_paid_membership_before_post()</code> flagged validation blockers. Standard free tier members are locked with view-only lookbook privileges.
            </p>

            {/* Comparison specs */}
            <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl my-5 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">View Lookbook & Feed</span>
                <span className="text-emerald-600 font-bold">Free & Paid</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Place Corporate Custom Orders</span>
                <span className="text-emerald-600 font-bold">Unrestricted Clients</span>
              </div>
              <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-200/55">
                <span className="text-slate-500">Publish Outfit Lookbooks</span>
                <span className="text-slate-400 line-through">Paid Elite Only</span>
              </div>
              <div className="flex items-center justify-between text-xs pt-0.5">
                <span className="text-slate-900 font-semibold text-xs">Unlock Elite Designer Plan:</span>
                <span className="text-amber-600 font-bold">$12.99 / mo</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowSubscriptionGate(false)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs py-2.5 rounded-xl cursor-pointer transition-colors text-center"
              >
                Close Notice
              </button>
              <button
                onClick={handleSubscribe}
                className="flex-1 bg-slate-900 hover:bg-amber-600 text-white font-semibold text-xs py-2.5 rounded-xl cursor-pointer transition-colors text-center shadow"
              >
                Subscribe Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- CREATE NEW LOOKBOOK MODAL (Paid only) --- */}
      {showNewPostModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <form onSubmit={handleCreatePost} className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-100 shadow-2xl relative font-sans space-y-4">
            <h3 className="text-base font-bold text-slate-800">Publish Bespoke Outfit Lookbook</h3>
            
            {/* Image choice presets */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Selected Outfit Graphic</label>
              <div className="grid grid-cols-4 gap-2">
                {imagePresets.map(preset => (
                  <button
                    key={preset.name}
                    type="button"
                    title={preset.name}
                    onClick={() => setNewPostImage(preset.url)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 relative cursor-pointer ${
                      newPostImage === preset.url ? 'border-amber-500 shadow-sm' : 'border-transparent opacity-60'
                    }`}
                  >
                    <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </button>
                ))}
              </div>
            </div>

            {/* Caption */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Lookbook Caption text</label>
              <textarea
                required
                rows={3}
                placeholder="Give details about stitching, base fabrics used, and model dimensions..."
                value={newPostCaption}
                onChange={(e) => setNewPostCaption(e.target.value)}
                className="w-full text-xs font-sans rounded-xl border border-slate-200/80 px-3 py-2 bg-slate-50 focus:bg-white outline-none focus:border-amber-500 transition-all resize-none"
              />
            </div>

            {/* Tags */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Tags (Comma-separated)</label>
              <input
                type="text"
                placeholder="e.g. suits, pinstripe, winter2026"
                value={newPostTags}
                onChange={(e) => setNewPostTags(e.target.value)}
                className="w-full text-xs font-sans rounded-xl border border-slate-200/80 px-3 py-2 bg-slate-50 focus:bg-white outline-none focus:border-amber-500 transition-all font-mono"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowNewPostModal(false)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs py-2 rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs py-2 rounded-lg transition-colors cursor-pointer shadow-sm"
              >
                Post Outfit Lookbook
              </button>
            </div>
          </form>
        </div>
      )}

      {/* --- CREATE NEW COMMERCE PRODUCT MODAL --- */}
      {showNewProductModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <form onSubmit={handleCreateProduct} className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-100 shadow-2xl relative font-sans space-y-4">
            <h3 className="text-base font-bold text-slate-800">List Boutique Shop Garment</h3>
            
            {/* Image choice presets */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Garment Listing Photograph</label>
              <div className="grid grid-cols-4 gap-2">
                {imagePresets.map(preset => (
                  <button
                    key={preset.name}
                    type="button"
                    title={preset.name}
                    onClick={() => setNewProductImage(preset.url)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 relative cursor-pointer ${
                      newProductImage === preset.url ? 'border-amber-500 shadow-sm' : 'border-transparent'
                    }`}
                  >
                    <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </button>
                ))}
              </div>
            </div>

            {/* Product parameters inputs */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Product Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Classic Silk Blazer"
                  value={newProductTitle}
                  onChange={(e) => setNewProductTitle(e.target.value)}
                  className="w-full text-xs font-sans rounded-xl border border-slate-200/80 px-3 py-2 bg-slate-50 focus:bg-white outline-none focus:border-amber-500 transition-all font-semibold"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Standard Price ($)</label>
                <input
                  type="number"
                  required
                  min="50"
                  value={newProductPrice}
                  onChange={(e) => setNewProductPrice(parseFloat(e.target.value))}
                  className="w-full text-xs font-sans rounded-xl border border-slate-200/80 px-3 py-2 bg-slate-50 focus:bg-white outline-none focus:border-amber-500 transition-all font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Fabric & Sizing Specs</label>
              <textarea
                required
                rows={2}
                placeholder="Details of materials, fit, standard sizing charts (S/M/L)..."
                value={newProductDesc}
                onChange={(e) => setNewProductDesc(e.target.value)}
                className="w-full text-xs font-sans rounded-xl border border-slate-200/80 px-3 py-2 bg-slate-50 focus:bg-white outline-none focus:border-amber-500 transition-all resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Category</label>
                <select
                  value={newProductCategory}
                  onChange={(e) => setNewProductCategory(e.target.value)}
                  className="w-full text-xs font-sans rounded-xl border border-slate-200/80 px-3 py-2 bg-slate-50 focus:bg-white outline-none focus:border-amber-500 transition-all"
                >
                  <option value="Suits">Suits</option>
                  <option value="Coats">Coats</option>
                  <option value="Hats">Hats</option>
                  <option value="Accessories">Accessories</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Initial Stock Units</label>
                <input
                  type="number"
                  min="1"
                  value={newProductStock}
                  onChange={(e) => setNewProductStock(parseInt(e.target.value))}
                  className="w-full text-xs font-sans rounded-xl border border-slate-200/80 px-3 py-2 bg-slate-50 focus:bg-white outline-none focus:border-amber-500 transition-all font-mono"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowNewProductModal(false)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold text-xs py-2 rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-slate-900 hover:bg-amber-600 text-white font-semibold text-xs py-2 rounded-lg transition-colors cursor-pointer shadow-sm animate-pulse-amber"
              >
                List Boutique Item
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}

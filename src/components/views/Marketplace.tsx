import React, { useState } from 'react';
import { Search, Plus, Filter, Tag, Heart, MapPin, CheckCircle2, ShoppingCart, Sparkles } from 'lucide-react';
import { Card, Button, Badge, Modal, Input } from '../UI';
import { MarketplaceItem, Language } from '../../types';
import { Translate, useAutoTranslate } from '../Translate';

const INITIAL_MARKETPLACE: MarketplaceItem[] = [
  {
    id: '1',
    title: 'Upcycled Denim Tote Bag',
    description: 'Beautiful robust shoulder bag crafted from three pairs of discarded raw indigo cotton jeans. Strong handles and multiple secure utility pockets.',
    price: 15,
    type: 'upcycled',
    category: 'Textiles',
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=400&q=80',
    location: 'Mumbai, MH'
  },
  {
    id: '2',
    title: 'Vintage Solid Teak Wooden Chair',
    description: 'Minor superficial scuffs on the armrest. Solid build, ready for immediate reuse. Donation pickup only.',
    price: 0,
    type: 'donate',
    category: 'Furniture',
    image: 'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=400&q=80',
    location: 'Bangalore, KA'
  },
  {
    id: '3',
    title: 'Refurbished Lenovo ThinkPad T480',
    description: 'Fresh thermal paste applied. 16GB RAM, 512GB SSD. Perfect for educational, student or NGO productivity.',
    price: 180,
    type: 'sell',
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=400&q=80',
    location: 'Delhi, NCR'
  },
  {
    id: '4',
    title: 'Repurposed Glass Jar Planters',
    description: 'Hand-painted decorative mason jars suitable for indoor herb gardening or succulent potting. Coated with waterproof paint.',
    price: 5,
    type: 'upcycled',
    category: 'Glassware',
    image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=400&q=80',
    location: 'Chennai, TN'
  }
];

interface MarketplaceProps {
  lang: Language;
}

export const Marketplace: React.FC<MarketplaceProps> = ({ lang }) => {
  const [items, setItems] = useState<MarketplaceItem[]>(INITIAL_MARKETPLACE);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'sell' | 'donate' | 'upcycled'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [type, setType] = useState<'sell' | 'donate' | 'upcycled'>('sell');
  const [category, setCategory] = useState('Textiles');
  const [location, setLocation] = useState('');

  // Dynamically auto-translated text strings
  const searchPlaceholder = useAutoTranslate("Search upcycled denim, vintage tables, electrical components...", lang);
  const itemTitleLabel = useAutoTranslate("Item Title", lang);
  const itemTitlePlaceholder = useAutoTranslate("e.g. Handmade Woolen Gloves, Repaired Microwave", lang);
  const pricePlaceholder = useAutoTranslate("0 for donations", lang);
  const priceLabel = useAutoTranslate("Price (USD)", lang);
  const detailsPlaceholder = useAutoTranslate("Describe material wear, dimensions, or custom upcycling processes done.", lang);
  const locationLabel = useAutoTranslate("Location (City, State)", lang);
  const locationPlaceholder = useAutoTranslate("e.g. Pune, MH", lang);

  const handleCreateListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !location) return;

    const newItem: MarketplaceItem = {
      id: Date.now().toString(),
      title,
      description,
      price: type === 'donate' ? 0 : Number(price) || 5,
      type,
      category,
      image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=400&q=80', // Default placeholder
      location
    };

    setItems(prev => [newItem, ...prev]);
    setSuccessMsg(true);
    setTimeout(() => {
      setSuccessMsg(false);
      setIsModalOpen(false);
      // Reset form fields
      setTitle('');
      setDescription('');
      setPrice('');
      setLocation('');
    }, 1500);
  };

  const filteredItems = items.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = activeFilter === 'all' || item.type === activeFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      
      {/* Title section with Create action */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-left">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white font-display">
            <Translate lang={lang}>Circular Bazaar</Translate>
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            <Translate lang={lang}>Acquire pre-loved goods or list upcycled creations to divert waste products away from landfills.</Translate>
          </p>
        </div>
        <Button 
          variant="primary" 
          icon={<Plus className="w-4 h-4" />}
          onClick={() => setIsModalOpen(true)}
        >
          <Translate lang={lang}>Create Listing</Translate>
        </Button>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 w-4.5 h-4.5" />
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-eco-500 text-slate-900 dark:text-slate-100 placeholder-slate-400"
          />
        </div>

        {/* Filter Tab Buttons */}
        <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl self-start overflow-x-auto max-w-full">
          {(['all', 'sell', 'donate', 'upcycled'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold capitalize whitespace-nowrap cursor-pointer transition
                ${activeFilter === filter 
                  ? 'bg-white dark:bg-slate-950 text-eco-600 dark:text-eco-400 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
            >
              {filter === 'all' ? (
                <Translate lang={lang}>All Items</Translate>
              ) : filter === 'donate' ? (
                <Translate lang={lang}>Donations</Translate>
              ) : filter === 'sell' ? (
                <Translate lang={lang}>Sell</Translate>
              ) : (
                <Translate lang={lang}>Upcycled</Translate>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Listings Grid */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredItems.map((item) => (
            <Card key={item.id} className="flex flex-col h-full !p-0 overflow-hidden border border-slate-200 dark:border-slate-800">
              <div className="relative h-44 w-full">
                <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                <div className="absolute top-3 left-3 flex gap-1">
                  <Badge variant={item.type === 'donate' ? 'success' : item.type === 'upcycled' ? 'info' : 'neutral'}>
                    <Translate lang={lang}>{item.type}</Translate>
                  </Badge>
                  <Badge variant="neutral">
                    <Translate lang={lang}>{item.category}</Translate>
                  </Badge>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between text-left">
                <div className="space-y-1.5">
                  <div className="flex justify-between items-start gap-2">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white font-display line-clamp-1">
                      <Translate lang={lang}>{item.title}</Translate>
                    </h4>
                    <span className="text-sm font-bold font-mono text-eco-500 dark:text-eco-400">
                      {item.price === 0 ? <Translate lang={lang}>FREE</Translate> : `$${item.price}`}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed">
                    <Translate lang={lang}>{item.description}</Translate>
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-900/60 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <Translate lang={lang}>{item.location}</Translate>
                  </span>
                  
                  <Button variant="secondary" size="sm" className="px-3 py-1.5 text-xs">
                    {item.price === 0 ? <Translate lang={lang}>Claim</Translate> : <Translate lang={lang}>Contact</Translate>}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-slate-50/50 dark:bg-slate-950/20 rounded-3xl border border-slate-150 dark:border-slate-900/40">
          <p className="text-sm text-slate-500">
            <Translate lang={lang}>No marketplace listings match your query. Be the first to create one!</Translate>
          </p>
        </div>
      )}

      {/* List Item Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={<Translate lang={lang}>List circular-economy items</Translate>}
      >
        {successMsg ? (
          <div className="py-8 text-center flex flex-col items-center justify-center">
            <div className="p-3 bg-eco-500/10 text-eco-650 rounded-full mb-3">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-base font-bold text-slate-900 dark:text-white font-display">
              <Translate lang={lang}>Listing Created Successfully!</Translate>
            </h4>
            <p className="text-xs text-slate-500 mt-1">
              <Translate lang={lang}>Item is now visible on the circular exchange pool.</Translate>
            </p>
          </div>
        ) : (
          <form onSubmit={handleCreateListing} className="space-y-4 text-left">
            <Input 
              label={itemTitleLabel} 
              placeholder={itemTitlePlaceholder} 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            
            <div className="w-full text-left">
              <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 mb-2 uppercase tracking-wider">
                <Translate lang={lang}>Listing Type</Translate>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['sell', 'donate', 'upcycled'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t)}
                    className={`py-2 rounded-xl text-xs font-semibold border transition cursor-pointer
                      ${type === t 
                        ? 'border-eco-500 bg-eco-50 dark:bg-eco-950/20 text-eco-600 dark:text-eco-400' 
                        : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:hover:bg-slate-900/10'}`}
                  >
                    {t === 'sell' ? (
                      <Translate lang={lang}>Sell</Translate>
                    ) : t === 'donate' ? (
                      <Translate lang={lang}>Donate</Translate>
                    ) : (
                      <Translate lang={lang}>Upcycled</Translate>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="w-full text-left">
                <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 mb-1.5 uppercase tracking-wider">
                  <Translate lang={lang}>Category</Translate>
                </label>
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-eco-500 text-slate-900 dark:text-slate-100 cursor-pointer"
                >
                  <option value="Textiles">Textiles</option>
                  <option value="Furniture">Furniture</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Glassware">Glassware</option>
                  <option value="Plastics">Plastics</option>
                  <option value="Paper & Cardboard">Paper & Cardboard</option>
                </select>
              </div>

              <Input 
                label={priceLabel} 
                type="number"
                placeholder={pricePlaceholder} 
                value={type === 'donate' ? '0' : price}
                onChange={(e) => setPrice(e.target.value)}
                disabled={type === 'donate'}
                required={type !== 'donate'}
              />
            </div>

            <div className="w-full text-left">
              <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 mb-1.5 uppercase tracking-wider">
                <Translate lang={lang}>Listing Details</Translate>
              </label>
              <textarea
                placeholder={detailsPlaceholder}
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-eco-500 text-slate-900 dark:text-slate-100 placeholder-slate-400"
                required
              />
            </div>

            <Input 
              label={locationLabel} 
              placeholder={locationPlaceholder} 
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
            />

            <div className="pt-3 flex gap-3">
              <Button type="submit" variant="primary" className="flex-1">
                <Translate lang={lang}>Post Circular Ad</Translate>
              </Button>
              <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
                <Translate lang={lang}>Cancel</Translate>
              </Button>
            </div>
          </form>
        )}
      </Modal>

    </div>
  );
};

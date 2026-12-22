import { useEffect, useRef, useState } from 'react'
import {
  BarChart3,
  Bell,
  Bold,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Download,
  EllipsisVertical,
  FileText,
  Italic,
  LayoutDashboard,
  LayoutGrid,
  List,
  MapPin,
  Menu as MenuIcon,
  MessageSquare,
  Package,
  Paperclip,
  Pencil,
  Plus,
  Search,
  Send,
  Settings,
  Smile,
  Sparkles,
  Star,
  Strikethrough,
  Trash2,
  Truck,
  Underline,
  UserRound,
  UtensilsCrossed,
  WalletCards,
  X,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import './App.css'

type Section =
  | 'Dashboard'
  | 'Order List'
  | 'Order Detail'
  | 'Customer'
  | 'Analytics'
  | 'Reviews'
  | 'Foods'
  | 'Food Detail'
  | 'Customer Detail'
  | 'Calendar'
  | 'Chat'
  | 'Wallet'
  | 'Settings'

type Period = 'Monthly' | 'Weekly' | 'Daily'
type OrderStatus = 'New Order' | 'Preparing' | 'On Delivery' | 'Delivered' | 'Cancelled'

interface OrderItem {
  name: string
  category: string
  qty: number
  price: number
  image: string
  reviews: number
}

interface OrderRecord {
  id: string
  date: string
  dateGroup: 'Today' | 'Yesterday'
  customer: string
  location: string
  postal: string
  amount: number
  status: OrderStatus
  avatar: number
  note: string
  items: OrderItem[]
}

interface CustomerRecord {
  id: string
  joinDate: string
  name: string
  role: string
  location: string
  email: string
  phone: string
  company: string
  totalSpent: number
  lastOrder: number
  balance: number
  avatar: number
}

interface FoodItem {
  id: number
  image: string
  name: string
  category: 'Burger' | 'Pizza' | 'Noodle'
  price: number
  stock: 'Available' | 'Low stock' | 'Out of stock'
  ingredients: string
  nutrition: string
}

interface ChatContact {
  id: number
  name: string
  preview: string
  time: string
  avatar: number
  unread: number
  online: boolean
}

interface ChatMessage {
  id: number
  direction: 'incoming' | 'outgoing'
  kind: 'text' | 'emoji' | 'sticker' | 'attachment'
  text: string
  formats?: string[]
}

interface PaymentRecord {
  id: number
  name: string
  channel: string
  amount: number
  card: string
  status: 'Pending' | 'Completed'
  period: Period
  avatar: number
}

const navItems: { label: Section; icon: typeof LayoutDashboard }[] = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Order List', icon: FileText },
  { label: 'Order Detail', icon: FileText },
  { label: 'Customer', icon: UserRound },
  { label: 'Analytics', icon: BarChart3 },
  { label: 'Reviews', icon: Pencil },
  { label: 'Foods', icon: UtensilsCrossed },
  { label: 'Food Detail', icon: FileText },
  { label: 'Customer Detail', icon: UserRound },
  { label: 'Calendar', icon: CalendarDays },
  { label: 'Chat', icon: MessageSquare },
  { label: 'Wallet', icon: CreditCard },
  { label: 'Settings', icon: Settings },
]

const orderDataByPeriod: Record<string, { name: string; value: number }[]> = {
  '17 April 2020 - 21 May 2020': [
    { name: 'Sun', value: 30 },
    { name: 'Mon', value: 38 },
    { name: 'Tue', value: 31 },
    { name: 'Wed', value: 49 },
    { name: 'Thu', value: 42 },
    { name: 'Fri', value: 56 },
    { name: 'Sat', value: 52 },
  ],
  '01 April 2020 - 30 April 2020': [
    { name: 'Sun', value: 24 },
    { name: 'Mon', value: 32 },
    { name: 'Tue', value: 41 },
    { name: 'Wed', value: 36 },
    { name: 'Thu', value: 44 },
    { name: 'Fri', value: 48 },
    { name: 'Sat', value: 39 },
  ],
  '01 May 2020 - 31 May 2020': [
    { name: 'Sun', value: 35 },
    { name: 'Mon', value: 46 },
    { name: 'Tue', value: 40 },
    { name: 'Wed', value: 58 },
    { name: 'Thu', value: 51 },
    { name: 'Fri', value: 64 },
    { name: 'Sat', value: 60 },
  ],
}

const revenueData = [
  { name: 'Jan', y2020: 31, y2021: 24 },
  { name: 'Feb', y2020: 37, y2021: 42 },
  { name: 'Mar', y2020: 33, y2021: 48 },
  { name: 'Apr', y2020: 68, y2021: 54 },
  { name: 'May', y2020: 72, y2021: 63 },
  { name: 'Jun', y2020: 54, y2021: 69 },
  { name: 'Jul', y2020: 58, y2021: 61 },
  { name: 'Aug', y2020: 45, y2021: 57 },
  { name: 'Sept', y2020: 68, y2021: 76 },
]

const customerMapData: Record<Period, { name: string; count: number; color: string }[]> = {
  Daily: [
    { name: 'Mon', count: 42, color: '#ffc400' },
    { name: 'Tue', count: 58, color: '#ff6161' },
    { name: 'Wed', count: 49, color: '#32a8f3' },
    { name: 'Thu', count: 66, color: '#19c78b' },
    { name: 'Fri', count: 80, color: '#ff6161' },
    { name: 'Sat', count: 72, color: '#ffc400' },
  ],
  Weekly: [
    { name: 'W1', count: 62, color: '#ffc400' },
    { name: 'W2', count: 78, color: '#ff6161' },
    { name: 'W3', count: 54, color: '#32a8f3' },
    { name: 'W4', count: 85, color: '#19c78b' },
    { name: 'W5', count: 69, color: '#ff6161' },
    { name: 'W6', count: 74, color: '#ffc400' },
  ],
  Monthly: [
    { name: 'Jan', count: 55, color: '#ffc400' },
    { name: 'Feb', count: 72, color: '#ff6161' },
    { name: 'Mar', count: 64, color: '#32a8f3' },
    { name: 'Apr', count: 90, color: '#19c78b' },
    { name: 'May', count: 83, color: '#ff6161' },
    { name: 'Jun', count: 76, color: '#ffc400' },
  ],
}

const dashboardMetricsByPeriod: Record<
  string,
  { orders: string; delivered: string; cancelled: string; revenue: string; pie: number[]; scale: number }
> = {
  '17 April 2020 - 21 May 2020': {
    orders: '75',
    delivered: '357',
    cancelled: '65',
    revenue: '$128',
    pie: [81, 22, 62],
    scale: 1,
  },
  '01 April 2020 - 30 April 2020': {
    orders: '62',
    delivered: '298',
    cancelled: '41',
    revenue: '$104',
    pie: [74, 31, 55],
    scale: 0.85,
  },
  '01 May 2020 - 31 May 2020': {
    orders: '94',
    delivered: '412',
    cancelled: '38',
    revenue: '$162',
    pie: [88, 37, 74],
    scale: 1.15,
  },
}

const foodImages = [
  'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1497534446932-c925b458314e?auto=format&fit=crop&w=500&q=80',
]

const initialOrders: OrderRecord[] = [
  {
    id: '#555231',
    date: '26 March 2020, 12:42 AM',
    dateGroup: 'Today',
    customer: 'Mikasa Ackerman',
    location: 'Corner Street 5th, London',
    postal: 'EC50 4GN',
    amount: 164.52,
    status: 'New Order',
    avatar: 45,
    note: 'Please ring the doorbell twice and include extra chili sauce.',
    items: [
      { name: 'Spicy Mozzarella Pasta', category: 'MAIN COURSE', qty: 3, price: 18.5, image: foodImages[0], reviews: 412 },
      { name: 'Watermelon Juice with Ice', category: 'BEVERAGE', qty: 4, price: 6.25, image: foodImages[4], reviews: 280 },
      { name: 'Italiano Pizza with Garlic', category: 'MAIN COURSE', qty: 2, price: 16.4, image: foodImages[2], reviews: 356 },
    ],
  },
  {
    id: '#555232',
    date: '26 March 2020, 11:42 AM',
    dateGroup: 'Today',
    customer: 'Eren Yeager',
    location: 'Johns Road London 671',
    postal: 'NW1 6XE',
    amount: 184.52,
    status: 'On Delivery',
    avatar: 12,
    note: 'Leave at the reception desk if not answered.',
    items: [
      { name: 'Burger Jumbo Special', category: 'MAIN COURSE', qty: 4, price: 14.5, image: foodImages[1], reviews: 454 },
      { name: 'Creamy Mushroom Soup', category: 'STARTER', qty: 2, price: 8.75, image: foodImages[3], reviews: 198 },
      { name: 'Berry Iced Lemonade', category: 'BEVERAGE', qty: 3, price: 5.5, image: foodImages[4], reviews: 221 },
    ],
  },
  {
    id: '#555233',
    date: '26 March 2020, 12:22 AM',
    dateGroup: 'Today',
    customer: 'Grisha Yeager',
    location: '31 The Green London',
    postal: 'SW1A 1AA',
    amount: 384.52,
    status: 'Delivered',
    avatar: 14,
    note: 'No onions on the pizza, extra napkins please.',
    items: [
      { name: 'Italiano Pizza with Garlic', category: 'MAIN COURSE', qty: 5, price: 16.4, image: foodImages[2], reviews: 356 },
      { name: 'Spicy Spaghetti Italiano', category: 'MAIN COURSE', qty: 3, price: 15.2, image: foodImages[0], reviews: 301 },
    ],
  },
  {
    id: '#555234',
    date: '25 March 2020, 10:42 AM',
    dateGroup: 'Yesterday',
    customer: 'Historia Reuss',
    location: '11 Church Road London',
    postal: 'E14 5AB',
    amount: 184.52,
    status: 'New Order',
    avatar: 25,
    note: 'Allergic to peanuts — please keep sauce separate.',
    items: [
      { name: 'Creamy Mushroom Soup', category: 'STARTER', qty: 3, price: 9.0, image: foodImages[3], reviews: 198 },
      { name: 'Berry Iced Lemonade', category: 'BEVERAGE', qty: 2, price: 6.0, image: foodImages[4], reviews: 221 },
    ],
  },
  {
    id: '#555235',
    date: '25 March 2020, 12:00 AM',
    dateGroup: 'Yesterday',
    customer: 'Levi Ackerman',
    location: '21 King Street London',
    postal: 'W1F 9JB',
    amount: 584.52,
    status: 'On Delivery',
    avatar: 11,
    note: 'Office lunch order — please include cutlery for 6.',
    items: [
      { name: 'Burger Jumbo Special', category: 'MAIN COURSE', qty: 6, price: 14.5, image: foodImages[1], reviews: 454 },
      { name: 'Italiano Pizza with Garlic', category: 'MAIN COURSE', qty: 4, price: 16.4, image: foodImages[2], reviews: 356 },
    ],
  },
  {
    id: '#555236',
    date: '25 March 2020, 13:42 AM',
    dateGroup: 'Yesterday',
    customer: 'Armin Melaney',
    location: '14 The Drive London',
    postal: 'N1 7GU',
    amount: 166.52,
    status: 'New Order',
    avatar: 18,
    note: 'Call upon arrival at the side gate.',
    items: [
      { name: 'Spicy Spaghetti Italiano', category: 'MAIN COURSE', qty: 2, price: 15.2, image: foodImages[0], reviews: 301 },
    ],
  },
  {
    id: '#555237',
    date: '24 March 2020, 14:42 AM',
    dateGroup: 'Yesterday',
    customer: 'Ronald Jamez',
    location: '68 Station Road London',
    postal: 'SE1 9SG',
    amount: 164.0,
    status: 'Delivered',
    avatar: 13,
    note: 'Add parmesan cheese packets.',
    items: [
      { name: 'Italiano Pizza with Garlic', category: 'MAIN COURSE', qty: 3, price: 16.4, image: foodImages[2], reviews: 356 },
    ],
  },
  {
    id: '#555238',
    date: '24 March 2020, 15:42 AM',
    dateGroup: 'Yesterday',
    customer: 'Anandreansyah',
    location: '45 Brighton Hills London',
    postal: 'SW3 4LY',
    amount: 164.02,
    status: 'Delivered',
    avatar: 15,
    note: 'Deliver before 7 PM.',
    items: [
      { name: 'Burger Jumbo Special', category: 'MAIN COURSE', qty: 2, price: 14.5, image: foodImages[1], reviews: 454 },
    ],
  },
  {
    id: '#555239',
    date: '24 March 2020, 16:42 AM',
    dateGroup: 'Yesterday',
    customer: 'Putra Prawira',
    location: '15 Leicester Street London',
    postal: 'WC2H 7LE',
    amount: 164.6,
    status: 'On Delivery',
    avatar: 19,
    note: 'Include ketchup and mayonnaise.',
    items: [
      { name: 'Watermelon Juice with Ice', category: 'BEVERAGE', qty: 5, price: 5.5, image: foodImages[4], reviews: 280 },
    ],
  },
]

const initialCustomers: CustomerRecord[] = [
  {
    id: '#C-004560',
    joinDate: '27 March 2020, 12:42 AM',
    name: 'Veronica',
    role: 'Product Manager',
    location: 'Corner Street 5th, London',
    email: 'veronica@mail.co.uk',
    phone: '+44 20 7946 0123',
    company: 'Northstar Labs',
    totalSpent: 78.92,
    lastOrder: 35.35,
    balance: 4250,
    avatar: 26,
  },
  {
    id: '#C-004561',
    joinDate: '28 March 2020, 12:42 AM',
    name: 'Rio Da Luca',
    role: 'UX Designer',
    location: 'Emerald Tower 6th, London',
    email: 'rio.daluca@mail.co.uk',
    phone: '+44 20 7946 0456',
    company: 'Highspeed Studios',
    totalSpent: 88.9,
    lastOrder: 18.75,
    balance: 9425,
    avatar: 12,
  },
  {
    id: '#C-004562',
    joinDate: '29 March 2020, 12:42 AM',
    name: 'Fernando',
    role: 'Chef Consultant',
    location: 'Blessing Hills 1st, London',
    email: 'fernando@mail.co.uk',
    phone: '+44 20 7946 0789',
    company: 'TasteWorks',
    totalSpent: 16.87,
    lastOrder: 75.55,
    balance: 3180,
    avatar: 14,
  },
  {
    id: '#C-004563',
    joinDate: '30 March 2020, 12:42 AM',
    name: 'Yenni Tan',
    role: 'Marketing Lead',
    location: 'Greensand 2nd, London',
    email: 'yenni.tan@mail.co.uk',
    phone: '+44 20 7946 0321',
    company: 'BrightPixel',
    totalSpent: 18.8,
    lastOrder: 57.75,
    balance: 6840,
    avatar: 32,
  },
  {
    id: '#C-004564',
    joinDate: '5 April 2020, 12:42 AM',
    name: 'Denny Chang',
    role: 'Software Engineer',
    location: 'St. Bakerfield 3rd, London',
    email: 'denny.chang@mail.co.uk',
    phone: '+44 20 7946 0654',
    company: 'CloudMesh',
    totalSpent: 38.92,
    lastOrder: 21.75,
    balance: 5110,
    avatar: 18,
  },
]

const initialFoods: FoodItem[] = [
  {
    id: 1,
    image: foodImages[0],
    name: 'Spicy Spaghetti Italiano',
    category: 'Noodle',
    price: 12.56,
    stock: 'Available',
    ingredients: 'Al dente spaghetti, cherry tomatoes, garlic, chili flakes, basil, olive oil, parmesan.',
    nutrition: 'Calories: 610 kcal · Protein: 22g · Carbs: 78g · Fat: 21g',
  },
  {
    id: 2,
    image: foodImages[1],
    name: 'Burger Jumbo Special with Spicy',
    category: 'Burger',
    price: 16.4,
    stock: 'Available',
    ingredients: 'Double beef patty, aged cheddar, brioche bun, tomato, lettuce, onion, spicy house sauce.',
    nutrition: 'Calories: 780 kcal · Protein: 38g · Carbs: 62g · Fat: 40g',
  },
  {
    id: 3,
    image: foodImages[2],
    name: 'Supreme Pizza with Beef Topping',
    category: 'Pizza',
    price: 18.9,
    stock: 'Available',
    ingredients: 'Hand-tossed dough, San Marzano sauce, mozzarella, seasoned beef, bell peppers, oregano.',
    nutrition: 'Calories: 840 kcal · Protein: 34g · Carbs: 92g · Fat: 36g',
  },
  {
    id: 4,
    image: foodImages[3],
    name: 'Creamy Herb Chicken Soup',
    category: 'Noodle',
    price: 9.75,
    stock: 'Low stock',
    ingredients: 'Roasted chicken, thyme, mushrooms, cream broth, carrots, celery, toasted sourdough.',
    nutrition: 'Calories: 410 kcal · Protein: 24g · Carbs: 32g · Fat: 20g',
  },
  {
    id: 5,
    image: foodImages[4],
    name: 'Mozzarella BBQ Melt Burger',
    category: 'Burger',
    price: 14.2,
    stock: 'Available',
    ingredients: 'Grilled patty, melted mozzarella, smoky BBQ glaze, crispy onions, pickles.',
    nutrition: 'Calories: 720 kcal · Protein: 35g · Carbs: 58g · Fat: 34g',
  },
  {
    id: 6,
    image: foodImages[2],
    name: 'Margherita Classic Pizza',
    category: 'Pizza',
    price: 13.5,
    stock: 'Available',
    ingredients: 'Tomato base, fresh buffalo mozzarella, sweet basil leaves, extra virgin olive oil.',
    nutrition: 'Calories: 690 kcal · Protein: 28g · Carbs: 80g · Fat: 26g',
  },
  {
    id: 7,
    image: foodImages[0],
    name: 'Truffle Garlic Butter Pasta',
    category: 'Noodle',
    price: 15.8,
    stock: 'Low stock',
    ingredients: 'Fresh fettuccine, roasted garlic, truffle oil, parsley, shaved pecorino.',
    nutrition: 'Calories: 650 kcal · Protein: 19g · Carbs: 74g · Fat: 30g',
  },
  {
    id: 8,
    image: foodImages[1],
    name: 'Double Smash Cheese Burger',
    category: 'Burger',
    price: 13.9,
    stock: 'Available',
    ingredients: 'Two smashed beef patties, American cheese, caramelized onions, house dill sauce.',
    nutrition: 'Calories: 710 kcal · Protein: 36g · Carbs: 48g · Fat: 42g',
  },
  {
    id: 9,
    image: foodImages[3],
    name: 'Pepperoni Feast Thin Pizza',
    category: 'Pizza',
    price: 17.25,
    stock: 'Out of stock',
    ingredients: 'Crispy thin crust, mozzarella blend, smoked pepperoni, oregano, chili honey drizzle.',
    nutrition: 'Calories: 890 kcal · Protein: 37g · Carbs: 84g · Fat: 44g',
  },
  {
    id: 10,
    image: foodImages[4],
    name: 'Spicy Chili Oil Noodles',
    category: 'Noodle',
    price: 11.4,
    stock: 'Available',
    ingredients: 'Wheat noodles, Sichuan chili oil, sesame paste, scallions, crispy garlic.',
    nutrition: 'Calories: 540 kcal · Protein: 16g · Carbs: 72g · Fat: 20g',
  },
]

const chatContacts: ChatContact[] = [
  { id: 1, name: 'Robert Johanson', preview: 'Can you confirm the Friday catering?', time: '2m ago', avatar: 8, unread: 2, online: true },
  { id: 2, name: 'Chloe Jess', preview: 'I finished updating the dessert menu.', time: '1h ago', avatar: 16, unread: 0, online: true },
  { id: 3, name: 'Roberto', preview: 'Last week, do you remember?', time: '12:45 AM', avatar: 12, unread: 0, online: true },
  { id: 4, name: 'Lisa Blekurrent', preview: 'Supplier invoice was sent earlier.', time: 'Yesterday', avatar: 32, unread: 0, online: false },
  { id: 5, name: 'Olivia Braun', preview: 'Hey, you forgot to upload the photos.', time: 'Yesterday', avatar: 44, unread: 0, online: false },
]

const initialMessages: Record<number, ChatMessage[]> = {
  1: [
    { id: 101, direction: 'incoming', kind: 'text', text: 'Hi Samantha! Can you confirm the Friday catering order for 40 guests?' },
    { id: 102, direction: 'outgoing', kind: 'text', text: 'Yes, we have it scheduled for 12:30 PM. Delivery driver is assigned.' },
  ],
  2: [
    { id: 201, direction: 'incoming', kind: 'text', text: 'I finished updating the seasonal dessert menu and prices.' },
    { id: 202, direction: 'outgoing', kind: 'text', text: 'Awesome, I will review it before tonight’s dinner shift.' },
  ],
  3: [
    { id: 301, direction: 'incoming', kind: 'text', text: 'Hi everyone! Let’s start our discussion now about the kickoff meeting next week.' },
    { id: 302, direction: 'incoming', kind: 'text', text: 'Is everyone okay with that schedule?' },
    { id: 303, direction: 'outgoing', kind: 'text', text: 'Uhmm, can I reschedule the meeting?' },
    { id: 304, direction: 'outgoing', kind: 'text', text: 'I still have 2 tasks left at that time.' },
  ],
  4: [
    { id: 401, direction: 'incoming', kind: 'text', text: 'The fresh produce invoice was sent earlier today.' },
  ],
  5: [
    { id: 501, direction: 'incoming', kind: 'text', text: 'Hey, you forgot to upload the new burger photos for the promo!' },
  ],
}

const initialPayments: PaymentRecord[] = [
  { id: 1, name: 'Petterdraw', channel: 'Online Shop', amount: 5553, card: 'MasterCard 404', status: 'Pending', period: 'Daily', avatar: 10 },
  { id: 2, name: 'Olivia Brownlee', channel: 'Online Shop', amount: 5553, card: 'MasterCard 404', status: 'Completed', period: 'Daily', avatar: 11 },
  { id: 3, name: 'Northstar Catering', channel: 'Corporate', amount: 2840, card: 'Visa 1234', status: 'Completed', period: 'Weekly', avatar: 12 },
  { id: 4, name: 'FreshFarm Co.', channel: 'Supplier', amount: 1290, card: 'Visa 1234', status: 'Completed', period: 'Monthly', avatar: 13 },
]

function useToast() {
  const [notice, setNotice] = useState('')
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 2600)
    return () => window.clearTimeout(timer)
  }, [notice])
  return { notice, showToast: setNotice }
}

function App() {
  const [active, setActive] = useState<Section>('Dashboard')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [globalSearch, setGlobalSearch] = useState('')
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders)
  const [selectedOrderId, setSelectedOrderId] = useState<string>(initialOrders[1].id)
  const [customers] = useState<CustomerRecord[]>(initialCustomers)
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(initialCustomers[1].id)
  const [foods, setFoods] = useState<FoodItem[]>(initialFoods)
  const [selectedFoodId, setSelectedFoodId] = useState<number>(initialFoods[1].id)
  const [restaurantName, setRestaurantName] = useState('Sedap Restaurant')
  const { notice, showToast } = useToast()

  const searchSection = () => {
    const query = globalSearch.trim().toLowerCase()
    if (!query) return
    const match = navItems.find(({ label }) => label.toLowerCase().includes(query))
    if (match) {
      setActive(match.label)
      setMobileOpen(false)
    } else {
      showToast(`No section matching "${globalSearch.trim()}"`)
    }
  }

  const selectedOrder = orders.find((order) => order.id === selectedOrderId) ?? orders[0]
  const selectedCustomer = customers.find((customer) => customer.id === selectedCustomerId) ?? customers[0]
  const selectedFood = foods.find((food) => food.id === selectedFoodId) ?? foods[0]

  const renderPage = () => {
    if (active === 'Dashboard') return <DashboardPage />
    if (active === 'Order List') {
      return (
        <OrderListPage
          orders={orders}
          setOrders={setOrders}
          onOpen={(id) => {
            setSelectedOrderId(id)
            setActive('Order Detail')
          }}
        />
      )
    }
    if (active === 'Order Detail') {
      return (
        <OrderDetailPage
          order={selectedOrder}
          onUpdateOrder={(updated) => setOrders((rows) => rows.map((row) => (row.id === updated.id ? updated : row)))}
          onBack={() => setActive('Order List')}
        />
      )
    }
    if (active === 'Customer') {
      return (
        <CustomerListPage
          customers={customers}
          onOpen={(id) => {
            setSelectedCustomerId(id)
            setActive('Customer Detail')
          }}
        />
      )
    }
    if (active === 'Analytics') return <AnalyticsPage />
    if (active === 'Reviews') return <ReviewsPage />
    if (active === 'Foods') {
      return (
        <FoodsPage
          items={foods}
          setItems={setFoods}
          onOpen={(id) => {
            setSelectedFoodId(id)
            setActive('Food Detail')
          }}
        />
      )
    }
    if (active === 'Food Detail') {
      return (
        <FoodDetailPage
          key={selectedFood.id}
          item={selectedFood}
          onUpdate={(updated) => setFoods((list) => list.map((entry) => (entry.id === updated.id ? updated : entry)))}
          onCreate={(created) => {
            setFoods((list) => [created, ...list])
            setSelectedFoodId(created.id)
          }}
        />
      )
    }
    if (active === 'Customer Detail') return <CustomerDetailPage key={selectedCustomer.id} customer={selectedCustomer} />
    if (active === 'Calendar') return <CalendarPage />
    if (active === 'Chat') return <ChatPage />
    if (active === 'Wallet') return <WalletPage />
    return <SettingsPage restaurantName={restaurantName} onChangeRestaurantName={setRestaurantName} />
  }

  return (
    <div className="sedap-shell">
      {notice && <div className="toast">{notice}</div>}
      <aside className={mobileOpen ? 'sedap-sidebar open' : 'sedap-sidebar'}>
        <button className="mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu">
          <X size={18} />
        </button>
        <div className="sedap-brand">
          <strong>
            Sedap<span>.</span>
          </strong>
          <small>Modern Admin Dashboard</small>
        </div>
        <nav className="sedap-nav">
          {navItems.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={active === label ? 'sedap-nav-item active' : 'sedap-nav-item'}
              onClick={() => {
                setActive(label)
                setMobileOpen(false)
              }}
            >
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </aside>
      {mobileOpen && <button className="sedap-overlay" onClick={() => setMobileOpen(false)} aria-label="Close" />}
      <main className="sedap-main">
        <header className="sedap-topbar">
          <button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <MenuIcon size={18} />
          </button>
          <div className="sedap-search">
            <input
              aria-label="Search"
              placeholder="Search section..."
              value={globalSearch}
              onChange={(event) => setGlobalSearch(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') searchSection()
              }}
            />
            <button className="search-icon-btn" onClick={searchSection} aria-label="Run search">
              <Search size={18} />
            </button>
          </div>
          <div className="sedap-actions">
            <button className="action-badge" aria-label="Notifications" onClick={() => setActive('Settings')}>
              <Bell size={18} />
              <b>21</b>
            </button>
            <button className="action-badge" aria-label="Messages" onClick={() => setActive('Chat')}>
              <MessageSquare size={18} />
              <b>55</b>
            </button>
            <button className="action-badge" aria-label="Schedule" onClick={() => setActive('Calendar')}>
              <Package size={18} />
              <b>15</b>
            </button>
            <button className="action-badge" aria-label="Settings" onClick={() => setActive('Settings')}>
              <Settings size={18} />
              <b>10</b>
            </button>
            <div className="sedap-profile">
              <span>Hello, Samantha</span>
              <img src="https://i.pravatar.cc/80?img=47" alt="Samantha profile" />
            </div>
          </div>
        </header>
        {renderPage()}
      </main>
    </div>
  )
}

function MetricCard({
  title,
  value,
  change,
  kind,
}: {
  title: string
  value: string
  change: string
  kind: 'order' | 'delivered' | 'cancelled' | 'revenue'
}) {
  return (
    <div className="sedap-metric">
      <div className={`metric-symbol ${kind}`}>
        {kind === 'revenue' ? <WalletCards /> : kind === 'cancelled' ? <X /> : kind === 'delivered' ? <Package /> : <FileText />}
        {kind === 'cancelled' && <span className="small-dot">×</span>}
      </div>
      <div>
        <strong>{value}</strong>
        <span>{title}</span>
        <small>{change}</small>
      </div>
    </div>
  )
}

function PageHeader({
  title,
  subtitle,
  action,
  onAction,
}: {
  title: string
  subtitle: string
  action?: string
  onAction?: () => void
}) {
  return (
    <div className="sedap-page-header">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {action && (
        <button className="sedap-primary" onClick={onAction}>
          {action}
        </button>
      )}
    </div>
  )
}

function DashboardPage() {
  const [periodOpen, setPeriodOpen] = useState(false)
  const [period, setPeriod] = useState('17 April 2020 - 21 May 2020')
  const [chartVisible, setChartVisible] = useState(true)
  const [showValues, setShowValues] = useState(true)
  const [pieMenuOpen, setPieMenuOpen] = useState(false)
  const [mapPeriodOpen, setMapPeriodOpen] = useState(false)
  const [mapPeriod, setMapPeriod] = useState<Period>('Weekly')

  const dataset = dashboardMetricsByPeriod[period]
  const currentOrders = orderDataByPeriod[period]
  const currentRevenue = revenueData.map((point) => ({
    ...point,
    y2020: Math.round(point.y2020 * dataset.scale),
    y2021: Math.round(point.y2021 * dataset.scale),
  }))

  const pieData = [
    { name: 'Order', label: 'Total Order', value: dataset.pie[0], color: '#ff6161' },
    { name: 'Growth', label: 'Customer Growth', value: dataset.pie[1], color: '#19c78b' },
    { name: 'Revenue', label: 'Total Revenue', value: dataset.pie[2], color: '#32a8f3' },
  ]

  const saveReport = () => {
    const csv = ['Day,Orders', ...currentOrders.map((item) => `${item.name},${item.value}`)].join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'sedap-order-report.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="sedap-content">
      <div className="sedap-page-header dashboard-title">
        <div>
          <h1>Dashboard</h1>
          <p>Hi, Samantha, Welcome back to Sedap Admin!</p>
        </div>
        <div className="period-control">
          <button className="period-button" onClick={() => setPeriodOpen((open) => !open)}>
            <CalendarDays size={18} />
            <span>
              <b>Filter Periode</b>
              <small>{period}</small>
            </span>
            <ChevronDown size={16} />
          </button>
          {periodOpen && (
            <div className="control-menu">
              {Object.keys(dashboardMetricsByPeriod).map((option) => (
                <button
                  key={option}
                  onClick={() => {
                    setPeriod(option)
                    setPeriodOpen(false)
                  }}
                >
                  {option}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <section className="sedap-metrics">
        <MetricCard title="Total Orders" value={dataset.orders} change="+12% (30 days)" kind="order" />
        <MetricCard title="Total Delivered" value={dataset.delivered} change="+8% (30 days)" kind="delivered" />
        <MetricCard title="Total Canceled" value={dataset.cancelled} change="-4% (30 days)" kind="cancelled" />
        <MetricCard title="Total Revenue" value={dataset.revenue} change="+15% (30 days)" kind="revenue" />
      </section>

      <section className="dashboard-top-grid">
        <div className="sedap-card pie-card">
          <div className="sedap-card-head">
            <h2>Pie Chart</h2>
            <div>
              <label>
                <input type="checkbox" checked={chartVisible} onChange={(event) => setChartVisible(event.target.checked)} /> Chart
              </label>
              <label className="show-value">
                <input type="checkbox" checked={showValues} onChange={(event) => setShowValues(event.target.checked)} /> Show Value
              </label>
              <button className="card-menu-button" onClick={() => setPieMenuOpen((open) => !open)} aria-label="Pie chart menu">
                <EllipsisVertical size={17} />
              </button>
              {pieMenuOpen && (
                <div className="card-control-menu">
                  <button
                    onClick={() => {
                      setChartVisible((value) => !value)
                      setPieMenuOpen(false)
                    }}
                  >
                    {chartVisible ? 'Hide chart' : 'Show chart'}
                  </button>
                  <button
                    onClick={() => {
                      setShowValues((value) => !value)
                      setPieMenuOpen(false)
                    }}
                  >
                    {showValues ? 'Hide values' : 'Show values'}
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="pie-grid">
            {pieData.map((item) => (
              <div className="pie-item" key={item.name}>
                <div className="mini-pie">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { value: chartVisible ? item.value : 0 },
                          { value: chartVisible ? 100 - item.value : 100 },
                        ]}
                        innerRadius={43}
                        outerRadius={64}
                        dataKey="value"
                        startAngle={90}
                        endAngle={-270}
                        stroke="none"
                      >
                        <Cell fill={item.color} />
                        <Cell fill="#edf1f4" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  {showValues && <strong>{item.value}%</strong>}
                </div>
                <b>{item.label}</b>
              </div>
            ))}
          </div>
        </div>

        <div className="sedap-card order-chart-card">
          <div className="sedap-card-head">
            <div>
              <h2>Chart Order</h2>
              <p>Daily order volume for the selected period</p>
            </div>
            <button className="save-report" onClick={saveReport}>
              <Download size={13} /> Save Report
            </button>
          </div>
          <div className="order-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={currentOrders} margin={{ top: 18, right: 12, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="orderBlue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#55acf1" stopOpacity=".28" />
                    <stop offset="100%" stopColor="#55acf1" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#edf1f4" strokeDasharray="3 3" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ba5b4' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ba5b4' }} />
                <Tooltip />
                <Area type="monotone" dataKey="value" stroke="#55acf1" strokeWidth={3} fill="url(#orderBlue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="dashboard-bottom-grid">
        <div className="sedap-card revenue-card">
          <div className="sedap-card-head">
            <h2>Total Revenue</h2>
            <div className="legend">
              <b>
                <i className="blue" />
                2020
              </b>
              <b>
                <i className="red" />
                2021
              </b>
            </div>
          </div>
          <div className="revenue-chart">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={currentRevenue}>
                <CartesianGrid stroke="#edf1f4" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ba5b4' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ba5b4' }} tickFormatter={(v) => `$${v}k`} />
                <Tooltip formatter={(val) => `$${val}k`} />
                <Line type="monotone" dataKey="y2020" name="2020" stroke="#32a8f3" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="y2021" name="2021" stroke="#ff6161" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="sedap-card map-card">
          <div className="map-card-head">
            <h2>Customer Map</h2>
            <div className="map-period-control">
              <button onClick={() => setMapPeriodOpen((open) => !open)}>
                {mapPeriod} <ChevronDown size={13} />
              </button>
              {mapPeriodOpen && (
                <div className="control-menu">
                  {(['Daily', 'Weekly', 'Monthly'] as const).map((option) => (
                    <button
                      key={option}
                      onClick={() => {
                        setMapPeriod(option)
                        setMapPeriodOpen(false)
                      }}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="customer-map-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={customerMapData[mapPeriod]} margin={{ top: 12, right: 6, left: -28, bottom: 0 }}>
                <CartesianGrid stroke="#edf1f4" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ba5b4' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#9ba5b4' }} />
                <Tooltip />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={16}>
                  {customerMapData[mapPeriod].map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  )
}

function OrderListPage({
  orders,
  setOrders,
  onOpen,
}: {
  orders: OrderRecord[]
  setOrders: React.Dispatch<React.SetStateAction<OrderRecord[]>>
  onOpen: (id: string) => void
}) {
  const [statusOpen, setStatusOpen] = useState(false)
  const [dateOpen, setDateOpen] = useState(false)
  const [status, setStatus] = useState<'All Status' | OrderStatus>('All Status')
  const [date, setDate] = useState<'All' | 'Today' | 'Yesterday'>('All')
  const [sortColumn, setSortColumn] = useState<'id' | 'date' | 'customer' | 'location' | 'amount' | 'status'>('id')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc')
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const { notice, showToast } = useToast()

  const visibleOrders = orders
    .filter((order) => status === 'All Status' || order.status === status)
    .filter((order) => date === 'All' || order.dateGroup === date)
    .sort((a, b) => {
      const left = sortColumn === 'amount' ? a.amount : a[sortColumn]
      const right = sortColumn === 'amount' ? b.amount : b[sortColumn]
      const result = typeof left === 'number' && typeof right === 'number' ? left - right : String(left).localeCompare(String(right))
      return sortDirection === 'asc' ? result : -result
    })

  const toggleSort = (column: typeof sortColumn) => {
    if (sortColumn === column) setSortDirection((direction) => (direction === 'asc' ? 'desc' : 'asc'))
    else {
      setSortColumn(column)
      setSortDirection('asc')
    }
  }

  const changeStatus = (id: string, nextStatus: OrderStatus) => {
    setOrders((rows) => rows.map((row) => (row.id === id ? { ...row, status: nextStatus } : row)))
    setOpenMenuId(null)
    showToast(`Order ${id} changed to ${nextStatus}`)
  }

  const statusClass = (s: OrderStatus) => {
    if (s === 'New Order') return 'new'
    if (s === 'On Delivery' || s === 'Preparing') return 'delivery'
    if (s === 'Cancelled') return 'cancelled'
    return 'done'
  }

  return (
    <div className="sedap-content" onClick={() => setOpenMenuId(null)}>
      {notice && <div className="toast">{notice}</div>}
      <PageHeader title="Your Orders" subtitle="This is your order list data" />
      <div className="sedap-card data-card">
        <div className="list-tools">
          <div className="control-wrap">
            <button onClick={() => { setStatusOpen((open) => !open); setDateOpen(false) }}>
              {status} <ChevronDown size={14} />
            </button>
            {statusOpen && (
              <div className="control-menu">
                {(['All Status', 'New Order', 'Preparing', 'On Delivery', 'Delivered', 'Cancelled'] as const).map((option) => (
                  <button
                    key={option}
                    onClick={() => {
                      setStatus(option)
                      setStatusOpen(false)
                    }}
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="control-wrap">
            <button onClick={() => { setDateOpen((open) => !open); setStatusOpen(false) }}>
              {date} <ChevronDown size={14} />
            </button>
            {dateOpen && (
              <div className="control-menu">
                {(['All', 'Today', 'Yesterday'] as const).map((option) => (
                  <button
                    key={option}
                    onClick={() => {
                      setDate(option)
                      setDateOpen(false)
                    }}
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="table-scroll">
          <table className="sedap-table order-list-table">
            <thead>
              <tr>
                <th><button onClick={() => toggleSort('id')}>Order ID {sortColumn === 'id' ? (sortDirection === 'asc' ? '↑' : '↓') : '↕'}</button></th>
                <th><button onClick={() => toggleSort('date')}>Date {sortColumn === 'date' ? (sortDirection === 'asc' ? '↑' : '↓') : '↕'}</button></th>
                <th><button onClick={() => toggleSort('customer')}>Customer Name {sortColumn === 'customer' ? (sortDirection === 'asc' ? '↑' : '↓') : '↕'}</button></th>
                <th><button onClick={() => toggleSort('location')}>Location {sortColumn === 'location' ? (sortDirection === 'asc' ? '↑' : '↓') : '↕'}</button></th>
                <th><button onClick={() => toggleSort('amount')}>Amount {sortColumn === 'amount' ? (sortDirection === 'asc' ? '↑' : '↓') : '↕'}</button></th>
                <th><button onClick={() => toggleSort('status')}>Status Order {sortColumn === 'status' ? (sortDirection === 'asc' ? '↑' : '↓') : '↕'}</button></th>
                <th />
              </tr>
            </thead>
            <tbody>
              {visibleOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="empty-table-cell">No orders match the selected filters.</td>
                </tr>
              ) : (
                visibleOrders.map((row) => (
                  <tr key={row.id} className="clickable-row">
                    <td onClick={() => onOpen(row.id)}>{row.id}</td>
                    <td onClick={() => onOpen(row.id)}>{row.date}</td>
                    <td onClick={() => onOpen(row.id)}>{row.customer}</td>
                    <td onClick={() => onOpen(row.id)}>{row.location}</td>
                    <td onClick={() => onOpen(row.id)}>${row.amount.toFixed(2)}</td>
                    <td onClick={() => onOpen(row.id)}>
                      <span className={`order-state ${statusClass(row.status)}`}>{row.status}</span>
                    </td>
                    <td className="order-row-menu" onClick={(event) => event.stopPropagation()}>
                      <button
                        aria-label={`Actions for ${row.id}`}
                        onClick={() => setOpenMenuId((prev) => (prev === row.id ? null : row.id))}
                      >
                        <EllipsisVertical size={16} />
                      </button>
                      {openMenuId === row.id && (
                        <div className="row-action-menu">
                          <button onClick={() => onOpen(row.id)}>View Detail</button>
                          <button onClick={() => changeStatus(row.id, 'On Delivery')}>Accept Order</button>
                          <button onClick={() => changeStatus(row.id, 'Delivered')}>Mark Delivered</button>
                          <button onClick={() => changeStatus(row.id, 'Cancelled')} className="reject-action">
                            Reject Order
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function OrderDetailPage({
  order,
  onUpdateOrder,
  onBack,
}: {
  order: OrderRecord
  onUpdateOrder: (updated: OrderRecord) => void
  onBack: () => void
}) {
  const [statusOpen, setStatusOpen] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const { notice, showToast } = useToast()

  const steps: OrderStatus[] = ['New Order', 'Preparing', 'On Delivery', 'Delivered']
  const progressIndex = steps.indexOf(order.status)

  const setStatus = (nextStatus: OrderStatus) => {
    onUpdateOrder({ ...order, status: nextStatus })
    setStatusOpen(false)
    showToast(`Status changed to ${nextStatus}`)
  }

  const cancelOrder = () => {
    onUpdateOrder({ ...order, status: 'Cancelled' })
    setCancelOpen(false)
    showToast('Order cancelled successfully')
  }

  const updateQty = (index: number, change: number) => {
    const items = order.items.map((item, itemIndex) =>
      itemIndex === index ? { ...item, qty: Math.max(1, item.qty + change) } : item,
    )
    const amount = items.reduce((sum, item) => sum + item.qty * item.price, 0)
    onUpdateOrder({ ...order, items, amount })
  }

  const removeItem = (index: number) => {
    const items = order.items.filter((_, itemIndex) => itemIndex !== index)
    const amount = items.reduce((sum, item) => sum + item.qty * item.price, 0)
    onUpdateOrder({ ...order, items, amount })
    showToast('Item removed from order')
  }

  return (
    <div className="sedap-content">
      {notice && <div className="toast">{notice}</div>}
      <div className="detail-heading">
        <div>
          <h1>Order ID {order.id}</h1>
          <p>
            <button className="breadcrumb-btn" onClick={onBack}>Orders</button> / Order Details
          </p>
        </div>
        <div>
          <button className="outline-danger" onClick={() => setCancelOpen(true)} disabled={order.status === 'Cancelled'}>
            Cancel Order
          </button>
          <div className="status-dropdown">
            <button className="sedap-primary status-trigger" onClick={() => setStatusOpen((open) => !open)}>
              <Truck size={15} /> {order.status} <ChevronDown size={14} />
            </button>
            {statusOpen && (
              <div className="status-menu">
                {steps.map((option) => (
                  <button key={option} onClick={() => setStatus(option)}>
                    {option}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="order-detail-grid">
        <aside>
          <div className="customer-mini">
            <img src={`https://i.pravatar.cc/120?img=${order.avatar}`} alt={order.customer} />
            <strong>{order.customer}</strong>
            <span>Customer</span>
          </div>
          <div className="note-card">
            <h3>Note Order</h3>
            <p>{order.note}</p>
          </div>
          <div className="address-card">
            <b><MapPin size={16} /></b>
            <div>
              <strong>{order.location}</strong>
              <span>{order.postal}</span>
            </div>
          </div>
          <div className="history-card">
            <h3>History</h3>
            <p><i className={order.status === 'Delivered' ? 'active-dot' : ''} /> Order Delivered</p>
            <p><i className={progressIndex >= 2 ? 'active-dot' : ''} /> On Delivery</p>
            <p><i className={progressIndex >= 1 ? 'active-dot' : ''} /> Preparing</p>
          </div>
        </aside>

        <section className="sedap-card detail-items">
          <div className="table-scroll">
            <table className="sedap-table">
              <thead>
                <tr>
                  <th>Items</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Total Price</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {order.items.map((item, index) => (
                  <tr key={`${item.name}-${index}`}>
                    <td>
                      <div className="food-cell">
                        <img src={item.image} alt={item.name} />
                        <div>
                          <small>{item.category}</small>
                          <strong>{item.name}</strong>
                          <span>
                            ★★★★★ <em>({item.reviews} reviews)</em>
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="qty-control">
                        <button onClick={() => updateQty(index, -1)} aria-label="Decrease quantity">−</button>
                        <span>{item.qty}</span>
                        <button onClick={() => updateQty(index, 1)} aria-label="Increase quantity">+</button>
                      </div>
                    </td>
                    <td>${item.price.toFixed(2)}</td>
                    <td><b>${(item.qty * item.price).toFixed(2)}</b></td>
                    <td>
                      <button className="remove-item" onClick={() => removeItem(index)} aria-label="Remove item">
                        <X size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="tracking-card">
            <div className="tracking-head">
              <h3>Track Orders</h3>
              <p>
                {order.status === 'Cancelled'
                  ? 'Order was cancelled'
                  : order.status === 'Delivered'
                    ? 'Order delivered successfully'
                    : `Current stage: ${order.status}`}
              </p>
            </div>
            <div className="order-stepper">
              {steps.map((step, idx) => {
                const done = order.status !== 'Cancelled' && idx <= progressIndex
                return (
                  <div className={`stepper-step ${done ? 'done' : ''}`} key={step}>
                    <div className="stepper-circle">{done ? <Check size={14} /> : idx + 1}</div>
                    <span>{step}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      </div>

      {cancelOpen && (
        <div className="modal-backdrop" onMouseDown={() => setCancelOpen(false)}>
          <div className="simple-modal confirm-modal" onMouseDown={(event) => event.stopPropagation()}>
            <h2>Cancel this order?</h2>
            <p>The order status and delivery tracking will be marked as cancelled.</p>
            <div>
              <button className="plain-button" onClick={() => setCancelOpen(false)}>Keep order</button>
              <button className="outline-danger" onClick={cancelOrder}>Cancel order</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function CustomerListPage({
  customers,
  onOpen,
}: {
  customers: CustomerRecord[]
  onOpen: (id: string) => void
}) {
  const [filterOpen, setFilterOpen] = useState(false)
  const [filter, setFilter] = useState<'All customers' | 'High spent' | 'Recent'>('All customers')
  const [search, setSearch] = useState('')
  const [sortColumn, setSortColumn] = useState<'id' | 'joinDate' | 'name' | 'location' | 'totalSpent' | 'lastOrder'>('id')
  const [sortAsc, setSortAsc] = useState(true)
  const [rowMenuId, setRowMenuId] = useState<string | null>(null)
  const { notice, showToast } = useToast()

  const filteredCustomers = customers
    .filter((customer) => {
      if (filter === 'High spent') return customer.totalSpent >= 35
      if (filter === 'Recent') return customer.joinDate.includes('April') || customer.joinDate.includes('30 March')
      return true
    })
    .filter((customer) =>
      `${customer.id} ${customer.joinDate} ${customer.name} ${customer.location}`.toLowerCase().includes(search.toLowerCase()),
    )
    .sort((a, b) => {
      const left = a[sortColumn]
      const right = b[sortColumn]
      const result = typeof left === 'number' && typeof right === 'number' ? left - right : String(left).localeCompare(String(right))
      return sortAsc ? result : -result
    })

  const toggleSort = (column: typeof sortColumn) => {
    if (sortColumn === column) setSortAsc((value) => !value)
    else {
      setSortColumn(column)
      setSortAsc(true)
    }
  }

  return (
    <div className="sedap-content" onClick={() => setRowMenuId(null)}>
      {notice && <div className="toast">{notice}</div>}
      <div className="sedap-page-header customer-page-header">
        <div>
          <h1>General Customer</h1>
          <p>Here is your general customers list data</p>
        </div>
        <div className="customer-tools">
          <div className="customer-search">
            <Search size={16} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search customer" />
          </div>
          <div className="period-control">
            <button className="period-button" onClick={() => setFilterOpen((open) => !open)}>
              <Settings size={16} /> {filter}
            </button>
            {filterOpen && (
              <div className="control-menu">
                {(['All customers', 'High spent', 'Recent'] as const).map((option) => (
                  <button
                    key={option}
                    onClick={() => {
                      setFilter(option)
                      setFilterOpen(false)
                    }}
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="sedap-card data-card">
        <div className="table-scroll">
          <table className="sedap-table customer-table">
            <thead>
              <tr>
                <th><button onClick={() => toggleSort('id')}>Customer ID {sortColumn === 'id' ? (sortAsc ? '↑' : '↓') : '↕'}</button></th>
                <th><button onClick={() => toggleSort('joinDate')}>Join Date {sortColumn === 'joinDate' ? (sortAsc ? '↑' : '↓') : '↕'}</button></th>
                <th><button onClick={() => toggleSort('name')}>Customer Name {sortColumn === 'name' ? (sortAsc ? '↑' : '↓') : '↕'}</button></th>
                <th><button onClick={() => toggleSort('location')}>Location {sortColumn === 'location' ? (sortAsc ? '↑' : '↓') : '↕'}</button></th>
                <th><button onClick={() => toggleSort('totalSpent')}>Total Spent {sortColumn === 'totalSpent' ? (sortAsc ? '↑' : '↓') : '↕'}</button></th>
                <th><button onClick={() => toggleSort('lastOrder')}>Last Order {sortColumn === 'lastOrder' ? (sortAsc ? '↑' : '↓') : '↕'}</button></th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.map((row) => (
                <tr key={row.id} className="clickable-row">
                  <td onClick={() => onOpen(row.id)}>{row.id}</td>
                  <td onClick={() => onOpen(row.id)}>{row.joinDate}</td>
                  <td onClick={() => onOpen(row.id)}>{row.name}</td>
                  <td onClick={() => onOpen(row.id)}>{row.location}</td>
                  <td onClick={() => onOpen(row.id)}>${row.totalSpent.toFixed(2)}</td>
                  <td onClick={() => onOpen(row.id)}>${row.lastOrder.toFixed(2)}</td>
                  <td className="customer-row-menu" onClick={(event) => event.stopPropagation()}>
                    <button
                      aria-label={`Actions for ${row.name}`}
                      onClick={() => setRowMenuId((prev) => (prev === row.id ? null : row.id))}
                    >
                      <EllipsisVertical size={16} />
                    </button>
                    {rowMenuId === row.id && (
                      <div className="row-action-menu">
                        <button onClick={() => onOpen(row.id)}>View Detail</button>
                        <button
                          onClick={() => {
                            showToast(`Editing ${row.name}`)
                            setRowMenuId(null)
                          }}
                        >
                          Edit Customer
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function AnalyticsPage() {
  const [period, setPeriod] = useState<Period>('Monthly')
  const [periodOpen, setPeriodOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<number | null>(null)
  const { notice, showToast } = useToast()
  const scale = period === 'Daily' ? 0.72 : period === 'Weekly' ? 0.86 : 1

  const sellingItems = [
    { name: 'Medium Spicy Spaghetti Italiano', category: 'PASTA', price: 12.56, image: foodImages[0] },
    { name: 'Burger Jumbo Special with Spicy', category: 'BURGER', price: 16.4, image: foodImages[1] },
    { name: 'Supreme Pizza with Beef Topping', category: 'PIZZA', price: 18.9, image: foodImages[2] },
    { name: 'Creamy Herb Chicken Soup', category: 'SOUP', price: 9.75, image: foodImages[3] },
    { name: 'Berry Iced Watermelon Juice', category: 'DRINK', price: 5.67, image: foodImages[4] },
  ]

  const exportAnalytics = () => {
    const csv = ['Period,Item,Category,Price', ...sellingItems.map((item) => `${period},"${item.name}",${item.category},${item.price}`)].join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `analytics-${period.toLowerCase()}.csv`
    link.click()
    URL.revokeObjectURL(url)
    showToast(`Exported ${period} analytics CSV`)
  }

  return (
    <div className="sedap-content">
      {notice && <div className="toast">{notice}</div>}
      <div className="sedap-page-header">
        <div>
          <h1>Analytics</h1>
          <p>Here is your restaurant summary with graph view</p>
        </div>
        <div className="period-control">
          <button className="period-button" onClick={() => setPeriodOpen((open) => !open)}>
            <CalendarDays size={18} />
            <span>
              <b>Filter Periode</b>
              <small>{period} · 17 April 2020 - 21 May 2020</small>
            </span>
            <ChevronDown size={14} />
          </button>
          {periodOpen && (
            <div className="control-menu">
              {(['Monthly', 'Weekly', 'Daily'] as const).map((option) => (
                <button
                  key={option}
                  onClick={() => {
                    setPeriod(option)
                    setPeriodOpen(false)
                  }}
                >
                  {option}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="analytics-grid">
        <div className="sedap-card analytics-chart">
          <div className="sedap-card-head">
            <h2>Chart Orders</h2>
            <div className="mini-tabs">
              {(['Monthly', 'Weekly', 'Daily'] as const).map((option) => (
                <button key={option} className={period === option ? 'active' : ''} onClick={() => setPeriod(option)}>
                  {option}
                </button>
              ))}
            </div>
          </div>
          <div className="chart-kpis">
            <strong>{Math.round(257 * scale)}k</strong>
            <small>Total Sales</small>
            <strong>{Math.round(1245 * scale).toLocaleString()}</strong>
            <small>Avg. Sales per day</small>
          </div>
          <div className="big-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData.map((item) => ({ name: item.name, value: Math.round(item.y2021 * scale) }))}>
                <CartesianGrid stroke="#edf1f4" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="value" stroke="#18b992" strokeWidth={3} fill="#eefaf7" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="sedap-card selling-card">
          <div className="sedap-card-head">
            <h2>Most Selling Items</h2>
            <div className="selling-actions">
              <button className="export-button" onClick={exportAnalytics}>Export</button>
              <div className="mini-tabs">
                {(['Monthly', 'Weekly', 'Daily'] as const).map((option) => (
                  <button key={option} className={period === option ? 'active' : ''} onClick={() => setPeriod(option)}>
                    {option}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {sellingItems.map((item, i) => (
            <button
              className={selectedItem === i ? 'selling-row active' : 'selling-row'}
              key={item.name}
              onClick={() => {
                setSelectedItem(i)
                showToast(`${item.name} selected`)
              }}
            >
              <img src={item.image} alt={item.name} />
              <span className="selling-copy">
                <strong>{item.name}</strong>
                <small>{item.category}</small>
              </span>
              <b>${item.price.toFixed(2)}</b>
              <EllipsisVertical size={16} />
            </button>
          ))}
          {selectedItem !== null && (
            <div className="item-detail-popover">
              <strong>{sellingItems[selectedItem].name}</strong>
              <span>
                {period} sales · ${sellingItems[selectedItem].price.toFixed(2)}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function ReviewsPage() {
  const [period, setPeriod] = useState<Period>('Monthly')
  const [selectedReview, setSelectedReview] = useState<number | null>(null)
  const [liked, setLiked] = useState<number[]>([])
  const [replyOpen, setReplyOpen] = useState(false)
  const [reply, setReply] = useState('')
  const [replies, setReplies] = useState<Record<number, string>>({})
  const [sortOpen, setSortOpen] = useState(false)
  const [sort, setSort] = useState<'Latest' | 'Highest rated' | 'Oldest'>('Latest')
  const { notice, showToast } = useToast()

  const reviews = [
    {
      dish: 'Chicken Curry Special with Cucumber',
      author: 'Robertio Jr.',
      role: 'Graphic Designer',
      rating: 4.5,
      text: 'Rich flavor and generous portion! Arrived piping hot in less than 25 minutes.',
      image: foodImages[0],
      avatar: 10,
    },
    {
      dish: 'Spaghetti Special with Barbeque',
      author: 'Lord Ned Stark',
      role: 'Creative Director',
      rating: 4.8,
      text: 'The smoky barbecue glaze pairs surprisingly well with fresh pasta. Will order again.',
      image: foodImages[1],
      avatar: 11,
    },
    {
      dish: 'Pizza Mozzarella with Spicy Cream',
      author: 'Fredy Mercury',
      role: 'Music Producer',
      rating: 4.6,
      text: 'Crispy crust, balanced spice, and plenty of melted mozzarella. Top-notch packaging too.',
      image: foodImages[2],
      avatar: 12,
    },
  ]

  const otherReviews = [
    { author: 'Clara Bennett', rating: 5.0, date: '2 days ago', comment: 'Best delivery experience this month. Fresh ingredients and super polite courier.' },
    { author: 'David Kim', rating: 4.2, date: '5 days ago', comment: 'Burgers were delicious and juicy. Would love slightly crunchier fries next time.' },
    { author: 'Sofia Martinez', rating: 4.9, date: '1 week ago', comment: 'The watermelon juice is insanely refreshing. Ordered for the whole office!' },
  ].sort((a, b) => {
    if (sort === 'Highest rated') return b.rating - a.rating
    if (sort === 'Oldest') return b.date.localeCompare(a.date)
    return a.date.localeCompare(b.date)
  })

  return (
    <div className="sedap-content">
      {notice && <div className="toast">{notice}</div>}
      <div className="sedap-page-header">
        <div>
          <h1>Reviews</h1>
          <p>Dashboard / Customer Reviews</p>
        </div>
        <button className="period-button" onClick={() => showToast(`${period} review period active`)}>
          <CalendarDays size={18} />
          <span>
            <b>Filter Periode</b>
            <small>{period} · 17 April 2020 - 21 May 2020</small>
          </span>
        </button>
      </div>
      <div className="reviews-period">
        {(['Monthly', 'Weekly', 'Daily'] as const).map((option) => (
          <button key={option} className={period === option ? 'active' : ''} onClick={() => setPeriod(option)}>
            {option}
          </button>
        ))}
      </div>
      <div className="reviews-grid">
        {reviews.map((row, i) => (
          <article className="sedap-card review-card" key={row.dish}>
            <button className="review-open" onClick={() => setSelectedReview(i)} aria-label={`Open review by ${row.author}`}>
              <div className="review-top">
                <img src={row.image} alt={row.dish} />
                <div>
                  <strong>{row.dish}</strong>
                  <small>MAIN COURSE</small>
                </div>
              </div>
              <p>{row.text}</p>
            </button>
            {replies[i] && <div className="saved-reply"><b>Your reply:</b> {replies[i]}</div>}
            <div className="review-person">
              <img src={`https://i.pravatar.cc/80?img=${row.avatar}`} alt={row.author} />
              <div>
                <strong>{row.author}</strong>
                <span>{row.role}</span>
              </div>
              <b>
                <Star size={14} fill="#ffc400" color="#ffc400" /> {row.rating.toFixed(1)}
              </b>
            </div>
            <div className="review-actions">
              <button
                className={liked.includes(i) ? 'liked' : ''}
                onClick={() => setLiked((items) => (items.includes(i) ? items.filter((item) => item !== i) : [...items, i]))}
              >
                <Star size={14} fill={liked.includes(i) ? '#ffc400' : 'none'} /> {liked.includes(i) ? 'Liked' : 'Like'}
              </button>
              <button
                onClick={() => {
                  setSelectedReview(i)
                  setReply(replies[i] ?? '')
                  setReplyOpen(true)
                }}
              >
                Reply
              </button>
            </div>
          </article>
        ))}
      </div>

      <div className="sedap-card others-review">
        <div className="others-head">
          <div>
            <h2>Others review</h2>
            <p>Here is customer review about your restaurant</p>
          </div>
          <div className="period-control">
            <button className="others-sort" onClick={() => setSortOpen((open) => !open)}>
              {sort} <ChevronDown size={13} />
            </button>
            {sortOpen && (
              <div className="control-menu">
                {(['Latest', 'Highest rated', 'Oldest'] as const).map((option) => (
                  <button
                    key={option}
                    onClick={() => {
                      setSort(option)
                      setSortOpen(false)
                    }}
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="other-reviews-list">
          {otherReviews.map((item) => (
            <div className="other-review-row" key={item.author}>
              <div>
                <strong>{item.author}</strong>
                <small>{item.date}</small>
                <p>{item.comment}</p>
              </div>
              <span className="other-rating">
                <Star size={13} fill="#ffc400" color="#ffc400" /> {item.rating.toFixed(1)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {selectedReview !== null && (
        <div className="modal-backdrop" onMouseDown={() => { setSelectedReview(null); setReplyOpen(false) }}>
          <div className="simple-modal review-modal" onMouseDown={(event) => event.stopPropagation()}>
            <h2>{reviews[selectedReview].dish}</h2>
            <p>
              {reviews[selectedReview].author} · <b>{reviews[selectedReview].rating.toFixed(1)} stars</b>
            </p>
            <blockquote>{reviews[selectedReview].text}</blockquote>
            {replyOpen && (
              <label>
                Reply
                <textarea value={reply} onChange={(event) => setReply(event.target.value)} placeholder="Write a reply..." />
              </label>
            )}
            <div>
              <button className="outline-danger" onClick={() => { setSelectedReview(null); setReplyOpen(false) }}>
                Close
              </button>
              {replyOpen && (
                <button
                  className="sedap-primary"
                  disabled={!reply.trim()}
                  onClick={() => {
                    setReplies((prev) => ({ ...prev, [selectedReview]: reply.trim() }))
                    showToast('Reply sent')
                    setReply('')
                    setReplyOpen(false)
                    setSelectedReview(null)
                  }}
                >
                  Send reply
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function FoodsPage({
  items,
  setItems,
  onOpen,
}: {
  items: FoodItem[]
  setItems: React.Dispatch<React.SetStateAction<FoodItem[]>>
  onOpen: (id: number) => void
}) {
  const [newMenuOpen, setNewMenuOpen] = useState(false)
  const [editItem, setEditItem] = useState<FoodItem | null>(null)
  const [deleteItem, setDeleteItem] = useState<FoodItem | null>(null)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<'All' | FoodItem['category']>('All')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [filterOpen, setFilterOpen] = useState(false)
  const [menuName, setMenuName] = useState('')
  const [menuCategory, setMenuCategory] = useState<FoodItem['category']>('Burger')
  const { notice, showToast } = useToast()

  const filteredItems = items.filter(
    (item) => (categoryFilter === 'All' || item.category === categoryFilter) && item.name.toLowerCase().includes(search.toLowerCase()),
  )

  const confirmDelete = () => {
    if (!deleteItem) return
    setItems((list) => list.filter((entry) => entry.id !== deleteItem.id))
    showToast(`${deleteItem.name} deleted`)
    setDeleteItem(null)
  }

  const createMenu = () => {
    if (!menuName.trim()) return
    const nextItem: FoodItem = {
      id: Date.now(),
      image: foodImages[items.length % foodImages.length],
      name: menuName.trim(),
      category: menuCategory,
      price: 12.9,
      stock: 'Available',
      ingredients: 'Fresh local ingredients prepared to order.',
      nutrition: 'Calories: 580 kcal · Protein: 26g · Carbs: 60g · Fat: 24g',
    }
    setItems((list) => [nextItem, ...list])
    showToast(`${nextItem.name} added to ${nextItem.category}`)
    setMenuName('')
    setNewMenuOpen(false)
  }

  return (
    <div className="sedap-content">
      {notice && <div className="toast">{notice}</div>}
      <div className="sedap-page-header">
        <div>
          <h1>Foods</h1>
          <p>Manage your restaurant menu ({filteredItems.length} items)</p>
        </div>
        <div className="food-tools">
          <div className="food-search">
            <Search size={17} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search menu..." />
          </div>
          <div className="period-control">
            <button className="view-toggle" onClick={() => setFilterOpen((open) => !open)} title="Filter category">
              <Settings size={17} />
            </button>
            {filterOpen && (
              <div className="control-menu foods-filter-menu">
                {(['All', 'Burger', 'Pizza', 'Noodle'] as const).map((option) => (
                  <button
                    key={option}
                    onClick={() => {
                      setCategoryFilter(option)
                      setFilterOpen(false)
                    }}
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            className="view-toggle active"
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            title={viewMode === 'grid' ? 'Switch to list view' : 'Switch to grid view'}
          >
            {viewMode === 'grid' ? <List size={17} /> : <LayoutGrid size={17} />}
          </button>
          <button
            className="sedap-primary"
            onClick={() => {
              setMenuName('')
              setMenuCategory('Burger')
              setNewMenuOpen(true)
            }}
          >
            <Plus size={15} /> New Menu
          </button>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="sedap-card empty-state-card">No menu items match your search or category filter.</div>
      ) : (
        <div className={viewMode === 'grid' ? 'foods-grid' : 'foods-list'}>
          {filteredItems.map((item) => (
            <article className="sedap-card food-card" key={item.id}>
              <img src={item.image} alt={item.name} />
              <h3>{item.name}</h3>
              <small>Food / {item.category} · ${item.price.toFixed(2)}</small>
              <div>
                <button onClick={() => onOpen(item.id)}>
                  <span>◉</span>
                  <b>View</b>
                </button>
                <button
                  onClick={() => {
                    setEditItem(item)
                    setMenuName(item.name)
                    setMenuCategory(item.category)
                  }}
                >
                  <Pencil />
                  <b>Edit</b>
                </button>
                <button onClick={() => setDeleteItem(item)}>
                  <Trash2 />
                  <b>Delete</b>
                </button>
                <button
                  onClick={() => {
                    setItems((list) => [{ ...item, id: Date.now() }, ...list])
                    showToast('Menu duplicated')
                  }}
                >
                  <Package />
                  <b>Duplicate</b>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {newMenuOpen && (
        <div className="modal-backdrop" onMouseDown={() => setNewMenuOpen(false)}>
          <div className="simple-modal" onMouseDown={(e) => e.stopPropagation()}>
            <h2>New Menu</h2>
            <label>
              Menu name
              <input value={menuName} onChange={(event) => setMenuName(event.target.value)} placeholder="Menu name" />
            </label>
            <label>
              Category
              <select value={menuCategory} onChange={(event) => setMenuCategory(event.target.value as FoodItem['category'])}>
                <option value="Burger">Burger</option>
                <option value="Pizza">Pizza</option>
                <option value="Noodle">Noodle</option>
              </select>
            </label>
            <div>
              <button className="outline-danger" onClick={() => setNewMenuOpen(false)}>Cancel</button>
              <button className="sedap-primary" onClick={createMenu} disabled={!menuName.trim()}>Save</button>
            </div>
          </div>
        </div>
      )}

      {editItem && (
        <div className="modal-backdrop" onMouseDown={() => setEditItem(null)}>
          <div className="simple-modal" onMouseDown={(event) => event.stopPropagation()}>
            <h2>Edit Menu</h2>
            <label>
              Menu name
              <input value={menuName} onChange={(event) => setMenuName(event.target.value)} />
            </label>
            <label>
              Category
              <select value={menuCategory} onChange={(event) => setMenuCategory(event.target.value as FoodItem['category'])}>
                <option value="Burger">Burger</option>
                <option value="Pizza">Pizza</option>
                <option value="Noodle">Noodle</option>
              </select>
            </label>
            <div>
              <button className="outline-danger" onClick={() => setEditItem(null)}>Cancel</button>
              <button
                className="sedap-primary"
                onClick={() => {
                  setItems((list) =>
                    list.map((entry) =>
                      entry.id === editItem.id ? { ...entry, name: menuName.trim() || entry.name, category: menuCategory } : entry,
                    ),
                  )
                  setEditItem(null)
                  showToast('Menu updated successfully')
                }}
              >
                Save changes
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteItem && (
        <div className="modal-backdrop" onMouseDown={() => setDeleteItem(null)}>
          <div className="simple-modal confirm-modal" onMouseDown={(event) => event.stopPropagation()}>
            <h2>Delete "{deleteItem.name}"?</h2>
            <p>This will remove the item from the Foods list.</p>
            <div>
              <button className="plain-button" onClick={() => setDeleteItem(null)}>Cancel</button>
              <button className="outline-danger" onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function FoodDetailPage({
  item,
  onUpdate,
  onCreate,
}: {
  item: FoodItem
  onUpdate: (updated: FoodItem) => void
  onCreate: (created: FoodItem) => void
}) {
  const [editOpen, setEditOpen] = useState(false)
  const [addOpen, setAddOpen] = useState(false)
  const [newOpen, setNewOpen] = useState(false)
  const [draftName, setDraftName] = useState(item.name)
  const [draftCategory, setDraftCategory] = useState<FoodItem['category']>(item.category)
  const [draftStock, setDraftStock] = useState<FoodItem['stock']>(item.stock)
  const [quantity, setQuantity] = useState(1)
  const [price, setPrice] = useState(item.price)
  const [revenuePeriod, setRevenuePeriod] = useState<Period>('Monthly')
  const [editSection, setEditSection] = useState<null | 'Ingredients' | 'Nutrition'>(null)
  const [sectionDraft, setSectionDraft] = useState('')
  const { notice, showToast } = useToast()

  return (
    <div className="sedap-content">
      {notice && <div className="toast">{notice}</div>}
      <div className="sedap-page-header">
        <div>
          <h1>Food Detail</h1>
          <p>Menu performance, ingredients, and nutrition info</p>
        </div>
        <div className="food-tools">
          <button
            className="sedap-primary"
            onClick={() => {
              setDraftName('')
              setNewOpen(true)
            }}
          >
            <Plus size={15} /> New Menu
          </button>
        </div>
      </div>

      <div className="food-detail-grid">
        <section className="sedap-card food-detail-left">
          <h2>Detail Menus</h2>
          <div className="food-detail-main">
            <img src={item.image} alt={item.name} />
            <div>
              <span className={`stock stock-${item.stock.toLowerCase().replace(/\s+/g, '-')}`}>● Stock {item.stock}</span>
              <h3>{item.name}</h3>
              <p>
                Category: <b>{item.category}</b> · Price: <b>${item.price.toFixed(2)}</b>
              </p>
              <div className="food-detail-btns">
                <button className="sedap-primary" onClick={() => setAddOpen(true)}>
                  Add to Order
                </button>
                <button
                  className="plain-button"
                  onClick={() => {
                    setDraftName(item.name)
                    setDraftCategory(item.category)
                    setDraftStock(item.stock)
                    setEditOpen(true)
                  }}
                >
                  Edit Menu
                </button>
              </div>
            </div>
          </div>
          <div className="detail-section">
            <div className="detail-section-head">
              <h3>Ingredients</h3>
              <button
                onClick={() => {
                  setSectionDraft(item.ingredients)
                  setEditSection('Ingredients')
                }}
              >
                Edit
              </button>
            </div>
            <p>{item.ingredients}</p>
          </div>
          <div className="detail-section">
            <div className="detail-section-head">
              <h3>Nutrition Info</h3>
              <button
                onClick={() => {
                  setSectionDraft(item.nutrition)
                  setEditSection('Nutrition')
                }}
              >
                Edit
              </button>
            </div>
            <p>{item.nutrition}</p>
          </div>
        </section>

        <section className="sedap-card detail-revenue">
          <div className="detail-revenue-head">
            <div>
              <h2>Revenue</h2>
              <p>Revenue generated by this menu item</p>
            </div>
            <div className="mini-tabs">
              {(['Monthly', 'Weekly', 'Daily'] as const).map((option) => (
                <button key={option} className={revenuePeriod === option ? 'active' : ''} onClick={() => setRevenuePeriod(option)}>
                  {option}
                </button>
              ))}
            </div>
          </div>
          <div className="big-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={revenueData.map((point) => ({
                  name: point.name,
                  value:
                    revenuePeriod === 'Daily'
                      ? Math.round(point.y2021 * 0.72)
                      : revenuePeriod === 'Weekly'
                        ? Math.round(point.y2021 * 0.86)
                        : point.y2021,
                }))}
              >
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <CartesianGrid stroke="#edf1f4" vertical={false} />
                <Tooltip />
                <Area type="monotone" dataKey="value" stroke="#32a8f3" strokeWidth={3} fill="#eff8fd" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {editOpen && (
        <div className="modal-backdrop" onMouseDown={() => setEditOpen(false)}>
          <div className="simple-modal" onMouseDown={(event) => event.stopPropagation()}>
            <h2>Edit menu</h2>
            <label>
              Menu name
              <input value={draftName} onChange={(event) => setDraftName(event.target.value)} />
            </label>
            <label>
              Category
              <select value={draftCategory} onChange={(event) => setDraftCategory(event.target.value as FoodItem['category'])}>
                <option value="Burger">Burger</option>
                <option value="Pizza">Pizza</option>
                <option value="Noodle">Noodle</option>
              </select>
            </label>
            <label>
              Stock
              <select value={draftStock} onChange={(event) => setDraftStock(event.target.value as FoodItem['stock'])}>
                <option value="Available">Available</option>
                <option value="Low stock">Low stock</option>
                <option value="Out of stock">Out of stock</option>
              </select>
            </label>
            <div>
              <button className="outline-danger" onClick={() => setEditOpen(false)}>Cancel</button>
              <button
                className="sedap-primary"
                disabled={!draftName.trim()}
                onClick={() => {
                  onUpdate({ ...item, name: draftName.trim(), category: draftCategory, stock: draftStock })
                  setEditOpen(false)
                  showToast('Menu updated successfully')
                }}
              >
                Save changes
              </button>
            </div>
          </div>
        </div>
      )}

      {addOpen && (
        <div className="modal-backdrop" onMouseDown={() => setAddOpen(false)}>
          <div className="simple-modal" onMouseDown={(event) => event.stopPropagation()}>
            <h2>Add menu item</h2>
            <label>
              Quantity
              <input type="number" min="1" value={quantity} onChange={(event) => setQuantity(Math.max(1, Number(event.target.value)))} />
            </label>
            <label>
              Price
              <input type="number" min="0" step="0.01" value={price} onChange={(event) => setPrice(Math.max(0, Number(event.target.value)))} />
            </label>
            <div>
              <button className="outline-danger" onClick={() => setAddOpen(false)}>Cancel</button>
              <button
                className="sedap-primary"
                onClick={() => {
                  setAddOpen(false)
                  showToast(`${quantity} item(s) added at $${price.toFixed(2)}`)
                }}
              >
                Add menu
              </button>
            </div>
          </div>
        </div>
      )}

      {newOpen && (
        <div className="modal-backdrop" onMouseDown={() => setNewOpen(false)}>
          <div className="simple-modal" onMouseDown={(event) => event.stopPropagation()}>
            <h2>New Menu</h2>
            <label>
              Menu name
              <input value={draftName} onChange={(event) => setDraftName(event.target.value)} placeholder="Menu name" />
            </label>
            <label>
              Category
              <select value={draftCategory} onChange={(event) => setDraftCategory(event.target.value as FoodItem['category'])}>
                <option value="Burger">Burger</option>
                <option value="Pizza">Pizza</option>
                <option value="Noodle">Noodle</option>
              </select>
            </label>
            <div>
              <button className="outline-danger" onClick={() => setNewOpen(false)}>Cancel</button>
              <button
                className="sedap-primary"
                disabled={!draftName.trim()}
                onClick={() => {
                  onCreate({
                    id: Date.now(),
                    image: foodImages[Math.floor(Math.random() * foodImages.length)],
                    name: draftName.trim(),
                    category: draftCategory,
                    price: 14.5,
                    stock: 'Available',
                    ingredients: 'Fresh local ingredients prepared to order.',
                    nutrition: 'Calories: 600 kcal · Protein: 25g · Carbs: 65g · Fat: 25g',
                  })
                  setNewOpen(false)
                  showToast(`${draftName.trim()} created successfully`)
                }}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {editSection && (
        <div className="modal-backdrop" onMouseDown={() => setEditSection(null)}>
          <div className="simple-modal" onMouseDown={(event) => event.stopPropagation()}>
            <h2>Edit {editSection}</h2>
            <label>
              {editSection}
              <textarea value={sectionDraft} onChange={(event) => setSectionDraft(event.target.value)} />
            </label>
            <div>
              <button className="outline-danger" onClick={() => setEditSection(null)}>Cancel</button>
              <button
                className="sedap-primary"
                onClick={() => {
                  if (editSection === 'Ingredients') onUpdate({ ...item, ingredients: sectionDraft })
                  else onUpdate({ ...item, nutrition: sectionDraft })
                  setEditSection(null)
                  showToast(`${editSection} updated successfully`)
                }}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function CustomerDetailPage({ customer }: { customer: CustomerRecord }) {
  const [likedPeriod, setLikedPeriod] = useState<Period>('Monthly')
  const [orderedPeriod, setOrderedPeriod] = useState<Period>('Monthly')
  const [editOpen, setEditOpen] = useState(false)
  const [balanceOpen, setBalanceOpen] = useState(false)
  const [customerName, setCustomerName] = useState(customer.name)
  const [customerRole, setCustomerRole] = useState(customer.role)
  const [email, setEmail] = useState(customer.email)
  const [phone, setPhone] = useState(customer.phone)
  const { notice, showToast } = useToast()

  const likedData: Record<Period, number[]> = {
    Monthly: [55, 75, 42, 66, 58, 72, 48, 65, 38],
    Weekly: [62, 48, 70, 54, 76, 44, 68, 58, 82],
    Daily: [48, 65, 52, 78, 60, 72, 56, 68, 74],
  }
  const orderedItems: Record<Period, { name: string; category: string; price: number; image: string }[]> = {
    Monthly: [
      { name: 'Medium Spicy Spaghetti Italiano', category: 'SPAGHETTI', price: 12.56, image: foodImages[0] },
      { name: 'Burger Jumbo Special', category: 'BURGER', price: 16.4, image: foodImages[1] },
      { name: 'Supreme Beef Pizza', category: 'PIZZA', price: 18.9, image: foodImages[2] },
    ],
    Weekly: [
      { name: 'Burger Jumbo Special', category: 'BURGER', price: 16.4, image: foodImages[1] },
      { name: 'Creamy Herb Soup', category: 'SOUP', price: 9.75, image: foodImages[3] },
      { name: 'Watermelon Iced Juice', category: 'DRINK', price: 5.5, image: foodImages[4] },
    ],
    Daily: [
      { name: 'Supreme Beef Pizza', category: 'PIZZA', price: 18.9, image: foodImages[2] },
      { name: 'Medium Spicy Spaghetti Italiano', category: 'SPAGHETTI', price: 12.56, image: foodImages[0] },
      { name: 'Watermelon Iced Juice', category: 'DRINK', price: 5.5, image: foodImages[4] },
    ],
  }

  const max = Math.max(...likedData[likedPeriod])
  const favoriteIndex = likedData[likedPeriod].indexOf(max)
  const favoriteNames = [
    'Medium Spicy Spaghetti Italiano',
    'Pizza Mozzarella with Spicy Cream',
    'Burger Jumbo Special',
    'Spicy Nugget',
    'Pizza la Piazza',
    'Pizza Meal for Kids',
    'Chicken Curry Special',
    'Italiano Pizza',
    'Sprite Avocado Juice',
  ]

  return (
    <div className="sedap-content">
      {notice && <div className="toast">{notice}</div>}
      <PageHeader title="Customer Detail" subtitle="Here is your Customer Detail Profile" />
      <div className="customer-detail-grid">
        <section className="customer-profile">
          <img src={`https://i.pravatar.cc/180?img=${customer.avatar}`} alt={customerName} />
          <div>
            <h2>{customerName}</h2>
            <strong>{customerRole}</strong>
            <span>{customer.location}</span>
            <div>
              <b>✉ {email}</b>
              <b>☎ {phone}</b>
              <b>♡ {customer.company}</b>
            </div>
          </div>
          <button className="profile-edit" onClick={() => setEditOpen(true)} aria-label="Edit customer">
            <Pencil size={15} />
          </button>
        </section>
        <section className="wallet-mini">
          <button onClick={() => setBalanceOpen((open) => !open)}>•••</button>
          <small>Your Balance</small>
          <strong>${customer.balance.toLocaleString()}</strong>
          <p>2451 **** **** **** &nbsp;&nbsp; 02/21</p>
          <b>{customerName}</b>
          {balanceOpen && (
            <div className="balance-menu">
              <button onClick={() => { showToast('Top up opened'); setBalanceOpen(false) }}>Top up</button>
              <button onClick={() => { showToast('Payment history opened'); setBalanceOpen(false) }}>Payment history</button>
            </div>
          )}
        </section>
      </div>
      <div className="customer-lists-grid">
        <section className="sedap-card">
          <div className="sedap-card-head">
            <h2>Most Ordered Food</h2>
            <div className="mini-tabs">
              {(['Monthly', 'Weekly', 'Daily'] as const).map((option) => (
                <button key={option} className={orderedPeriod === option ? 'active' : ''} onClick={() => setOrderedPeriod(option)}>
                  {option}
                </button>
              ))}
            </div>
          </div>
          {orderedItems[orderedPeriod].map((item) => (
            <button
              className="selling-row customer-selling-row"
              key={item.name}
              onClick={() => showToast(`${item.name} — $${item.price.toFixed(2)}`)}
            >
              <img src={item.image} alt={item.name} />
              <div>
                <strong>{item.name}</strong>
                <small>{item.category}</small>
              </div>
              <b>${item.price.toFixed(2)}</b>
              <EllipsisVertical size={16} />
            </button>
          ))}
        </section>
        <section className="sedap-card liked-card">
          <div className="sedap-card-head">
            <h2>Most Liked Food</h2>
            <div className="mini-tabs">
              {(['Monthly', 'Weekly', 'Daily'] as const).map((option) => (
                <button key={option} className={likedPeriod === option ? 'active' : ''} onClick={() => setLikedPeriod(option)}>
                  {option}
                </button>
              ))}
            </div>
          </div>
          <div className="favorite-dish">
            <Star size={14} fill="#ffc400" color="#ffc400" />
            <span>
              Top: <b>{favoriteNames[favoriteIndex]}</b> · {max}% likes
            </span>
          </div>
          <div className="liked-bars">
            {likedData[likedPeriod].map((h, i) => (
              <button
                className={i === favoriteIndex ? 'favorite-bar' : 'liked-bar'}
                key={i}
                title={`${favoriteNames[i]} — ${h}% likes`}
                onClick={() => showToast(`${favoriteNames[i]}: ${h}% likes`)}
                style={{ height: `${h}%`, background: ['#55acf1', '#ff6161', '#16c78b', '#ffc400'][i % 4] }}
              >
                <span>{h}%</span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {editOpen && (
        <div className="modal-backdrop" onMouseDown={() => setEditOpen(false)}>
          <div className="simple-modal" onMouseDown={(event) => event.stopPropagation()}>
            <h2>Edit customer</h2>
            <label>Name<input value={customerName} onChange={(event) => setCustomerName(event.target.value)} /></label>
            <label>Role<input value={customerRole} onChange={(event) => setCustomerRole(event.target.value)} /></label>
            <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
            <label>Phone<input value={phone} onChange={(event) => setPhone(event.target.value)} /></label>
            <div>
              <button className="outline-danger" onClick={() => setEditOpen(false)}>Cancel</button>
              <button
                className="sedap-primary"
                disabled={!customerName.trim()}
                onClick={() => {
                  setEditOpen(false)
                  showToast('Customer profile updated')
                }}
              >
                Save changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function CalendarPage() {
  const [modalOpen, setModalOpen] = useState(false)
  const [eventName, setEventName] = useState('')
  const [eventDate, setEventDate] = useState('2021-04-25')
  const [eventTime, setEventTime] = useState('09:00')
  const [customEvents, setCustomEvents] = useState<{ name: string; date: string; time: string }[]>([])
  const [selectedDay, setSelectedDay] = useState<number | null>(25)
  const [calendarView, setCalendarView] = useState<'Date' | 'Week' | 'Month' | 'Year'>('Month')
  const [monthIdx, setMonthIdx] = useState(3)
  const { notice, showToast } = useToast()

  const months = [
    'January 2021',
    'February 2021',
    'March 2021',
    'April 2021',
    'May 2021',
    'June 2021',
    'July 2021',
    'August 2021',
    'September 2021',
    'October 2021',
    'November 2021',
    'December 2021',
  ]

  const year = 2021
  const firstDayOfMonth = new Date(year, monthIdx, 1).getDay()
  const daysInMonth = new Date(year, monthIdx + 1, 0).getDate()
  const prevMonthDays = new Date(year, monthIdx, 0).getDate()

  const cells: { label: number; inMonth: boolean; iso: string }[] = []
  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
    const d = prevMonthDays - i
    cells.push({ label: d, inMonth: false, iso: '' })
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const mm = String(monthIdx + 1).padStart(2, '0')
    const dd = String(d).padStart(2, '0')
    cells.push({ label: d, inMonth: true, iso: `${year}-${mm}-${dd}` })
  }
  while (cells.length % 7 !== 0 || cells.length < 35) {
    cells.push({ label: cells.length - firstDayOfMonth - daysInMonth + 1, inMonth: false, iso: '' })
  }

  const createEvent = () => {
    if (!eventName.trim()) return
    setCustomEvents((events) => [...events, { name: eventName.trim(), date: eventDate, time: eventTime }])
    showToast(`Schedule "${eventName.trim()}" created`)
    setModalOpen(false)
    setEventName('')
  }

  return (
    <div className="sedap-content">
      {notice && <div className="toast">{notice}</div>}
      <div className="calendar-header">
        <div className="calendar-title">
          <button onClick={() => setMonthIdx((i) => Math.max(0, i - 1))} aria-label="Previous month">
            <ChevronLeft size={15} />
          </button>
          <h1>{months[monthIdx]}</h1>
          <button onClick={() => setMonthIdx((i) => Math.min(11, i + 1))} aria-label="Next month">
            <ChevronRight size={15} />
          </button>
        </div>
        <div className="calendar-tabs">
          {(['Date', 'Week', 'Month', 'Year'] as const).map((view) => (
            <button key={view} className={calendarView === view ? 'active' : ''} onClick={() => setCalendarView(view)}>
              {view}
            </button>
          ))}
        </div>
        <div>
          <button
            onClick={() => {
              setMonthIdx(3)
              setSelectedDay(25)
              setCalendarView('Month')
            }}
          >
            Today (25)
          </button>
          <button className="sedap-primary" onClick={() => setModalOpen(true)}>
            <Plus size={15} /> New Schedule
          </button>
        </div>
      </div>

      {calendarView === 'Year' ? (
        <div className="year-grid">
          {months.map((label, idx) => (
            <button
              key={label}
              className={`sedap-card year-month-card ${idx === monthIdx ? 'active' : ''}`}
              onClick={() => {
                setMonthIdx(idx)
                setCalendarView('Month')
              }}
            >
              <strong>{label}</strong>
              <span>{new Date(year, idx + 1, 0).getDate()} days</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="calendar-grid">
          <div className="weekday">Sunday</div>
          <div className="weekday">Monday</div>
          <div className="weekday">Tuesday</div>
          <div className="weekday">Wednesday</div>
          <div className="weekday">Thursday</div>
          <div className="weekday">Friday</div>
          <div className="weekday">Saturday</div>
          {cells.map((cell, i) => (
            <button
              className={`calendar-day ${!cell.inMonth ? 'muted-day' : ''} ${cell.inMonth && selectedDay === cell.label ? 'selected' : ''}`}
              key={`${cell.iso}-${i}`}
              onClick={() => cell.inMonth && setSelectedDay(cell.label)}
            >
              <span>{cell.label}</span>
              {monthIdx === 3 && cell.inMonth && cell.label === 2 && <b className="event red-event">Spicy Nugget <em>3 more</em></b>}
              {monthIdx === 3 && cell.inMonth && cell.label === 5 && <b className="event red-event wide">Pizza la Piazza <em>3 more</em></b>}
              {monthIdx === 3 && cell.inMonth && cell.label === 7 && <b className="event gray-event">Event Pass</b>}
              {monthIdx === 3 && cell.inMonth && cell.label === 12 && <b className="event red-event wide">Staff Briefing <em>08:04 AM</em></b>}
              {monthIdx === 3 && cell.inMonth && cell.label === 25 && (
                <>
                  <b className="event green-event">Spicy Nugget <em>3 more</em></b>
                  <b className="event green-event">Menu Launch <em>2:00 PM</em></b>
                </>
              )}
              {monthIdx === 3 && cell.inMonth && cell.label === 28 && <b className="event blue-event">Inventory Check</b>}
              {customEvents
                .filter((event) => cell.iso && event.date === cell.iso)
                .map((event) => (
                  <b className="event blue-event custom-event" key={`${event.name}-${event.date}-${event.time}`}>
                    {event.name}
                    <em>{event.time}</em>
                  </b>
                ))}
            </button>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop" onMouseDown={() => setModalOpen(false)}>
          <div className="simple-modal" onMouseDown={(event) => event.stopPropagation()}>
            <h2>New schedule</h2>
            <label>Event name<input value={eventName} onChange={(event) => setEventName(event.target.value)} placeholder="Event name" /></label>
            <label>Date<input type="date" value={eventDate} onChange={(event) => setEventDate(event.target.value)} /></label>
            <label>Time<input type="time" value={eventTime} onChange={(event) => setEventTime(event.target.value)} /></label>
            <div>
              <button className="outline-danger" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="sedap-primary" onClick={createEvent} disabled={!eventName.trim()}>Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function ChatPage() {
  const [message, setMessage] = useState('')
  const [conversations, setConversations] = useState<Record<number, ChatMessage[]>>(initialMessages)
  const [activeFormat, setActiveFormat] = useState<string[]>([])
  const [emojiOpen, setEmojiOpen] = useState(false)
  const [stickerOpen, setStickerOpen] = useState(false)
  const [attachOpen, setAttachOpen] = useState(false)
  const [chatSearch, setChatSearch] = useState('')
  const [activeChatId, setActiveChatId] = useState(3)
  const messagesEndRef = useRef<HTMLDivElement | null>(null)
  const { notice, showToast } = useToast()

  const activeContact = chatContacts.find((c) => c.id === activeChatId) ?? chatContacts[0]
  const activeMessages = conversations[activeContact.id] ?? []

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeMessages.length, activeChatId])

  const appendMessage = (msg: ChatMessage) => {
    setConversations((prev) => ({
      ...prev,
      [activeContact.id]: [...(prev[activeContact.id] ?? []), msg],
    }))
  }

  const send = () => {
    if (!message.trim()) return
    appendMessage({
      id: Date.now(),
      direction: 'outgoing',
      kind: 'text',
      text: message.trim(),
      formats: [...activeFormat],
    })
    setMessage('')
    setActiveFormat([])
  }

  const applyFormat = (format: string) => {
    setActiveFormat((formats) => (formats.includes(format) ? formats.filter((item) => item !== format) : [...formats, format]))
  }

  const filteredContacts = chatContacts.filter((contact) =>
    `${contact.name} ${contact.preview}`.toLowerCase().includes(chatSearch.toLowerCase()),
  )

  return (
    <div className="sedap-content chat-content">
      {notice && <div className="toast">{notice}</div>}
      <div className="chat-layout">
        <aside className="sedap-card chat-list">
          <div className="chat-search">
            <Search size={17} />
            <input value={chatSearch} onChange={(event) => setChatSearch(event.target.value)} placeholder="Search conversation..." />
            <button onClick={() => showToast('New conversation opened')} title="New conversation">
              <Plus size={16} />
            </button>
          </div>
          <div className="chat-label">Pinned Message</div>
          {filteredContacts.map((contact) => (
            <button
              className={activeChatId === contact.id ? 'chat-person active' : 'chat-person'}
              key={contact.id}
              onClick={() => setActiveChatId(contact.id)}
            >
              <span className="chat-avatar">
                <img src={`https://i.pravatar.cc/80?img=${contact.avatar}`} alt={contact.name} />
                {contact.online && <i />}
              </span>
              <span className="chat-person-copy">
                <strong>{contact.name}</strong>
                <span>{contact.preview}</span>
              </span>
              <span className="chat-person-meta">
                <small>{contact.time}</small>
                {contact.unread > 0 && <b>{contact.unread}</b>}
              </span>
            </button>
          ))}
        </aside>

        <section className="sedap-card conversation">
          <div className="conversation-head">
            <div className="chat-person current-person">
              <img src={`https://i.pravatar.cc/80?img=${activeContact.avatar}`} alt={activeContact.name} />
              <div>
                <strong>{activeContact.name}</strong>
                <span className={activeContact.online ? 'status-online' : 'status-offline'}>
                  ● {activeContact.online ? 'Online' : 'Offline'}
                </span>
              </div>
            </div>
            <div className="conversation-tools">
              <button title="Mute" onClick={() => showToast(`Muted ${activeContact.name}`)}><Bell size={17} /></button>
              <button title="Clear search" onClick={() => setChatSearch('')}><Search size={17} /></button>
              <button title="Conversation info" onClick={() => showToast('Conversation info opened')}><EllipsisVertical size={17} /></button>
            </div>
          </div>

          <div className="messages">
            {activeMessages.map((item) => (
              <div className={`message-row ${item.direction} sent-bubble`} key={item.id}>
                {item.kind === 'text' && (
                  <div className={`bubble ${(item.formats || []).map((format) => `format-${format.toLowerCase()}`).join(' ')}`}>
                    {item.text}
                  </div>
                )}
                {item.kind === 'emoji' && <div className="bubble emoji-bubble">{item.text}</div>}
                {item.kind === 'sticker' && (
                  <div className="bubble sticker-bubble">
                    <span>{item.text}</span>
                  </div>
                )}
                {item.kind === 'attachment' && (
                  <div className="bubble attachment-bubble">
                    <span>{item.text === 'Image' ? '🖼' : '📄'}</span>
                    <b>{item.text}</b>
                  </div>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="message-input">
            <input
              className={`chat-message-input ${activeFormat.map((format) => `format-${format.toLowerCase()}`).join(' ')}`}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') send()
              }}
              placeholder="Write your message here..."
            />
            <div className="message-toolbar">
              <div className="format-actions">
                <button className={activeFormat.includes('Bold') ? 'active' : ''} onClick={() => applyFormat('Bold')} title="Bold"><Bold size={14} /></button>
                <button className={activeFormat.includes('Italic') ? 'active' : ''} onClick={() => applyFormat('Italic')} title="Italic"><Italic size={14} /></button>
                <button className={activeFormat.includes('Underline') ? 'active' : ''} onClick={() => applyFormat('Underline')} title="Underline"><Underline size={14} /></button>
                <button className={activeFormat.includes('Strikethrough') ? 'active' : ''} onClick={() => applyFormat('Strikethrough')} title="Strikethrough"><Strikethrough size={14} /></button>
              </div>
              <div className="compose-actions">
                <button className="send-message" onClick={send}>
                  <Send size={13} /> Send
                </button>
                <button
                  className="tool-button"
                  title="Attach"
                  onClick={() => { setAttachOpen((open) => !open); setEmojiOpen(false); setStickerOpen(false) }}
                >
                  <Paperclip size={16} />
                </button>
                <button
                  className="tool-button emoji-button"
                  title="Emoji"
                  onClick={() => { setEmojiOpen((open) => !open); setStickerOpen(false); setAttachOpen(false) }}
                >
                  <Smile size={16} />
                </button>
                <button
                  className="tool-button"
                  title="Stickers"
                  onClick={() => { setStickerOpen((open) => !open); setEmojiOpen(false); setAttachOpen(false) }}
                >
                  <Sparkles size={16} />
                </button>
              </div>
            </div>
            {attachOpen && (
              <div className="chat-popover attach-popover">
                <button onClick={() => { appendMessage({ id: Date.now(), direction: 'outgoing', kind: 'attachment', text: 'Image' }); setAttachOpen(false) }}>
                  🖼 <span>Image</span>
                </button>
                <button onClick={() => { appendMessage({ id: Date.now(), direction: 'outgoing', kind: 'attachment', text: 'Document' }); setAttachOpen(false) }}>
                  📄 <span>Document</span>
                </button>
              </div>
            )}
            {emojiOpen && (
              <div className="chat-popover emoji-popover">
                {['😀', '😂', '😍', '🥳', '👍', '👏', '🔥', '❤️', '😊', '🙌', '😎', '🎉'].map((emoji) => (
                  <button key={emoji} onClick={() => { appendMessage({ id: Date.now(), direction: 'outgoing', kind: 'emoji', text: emoji }); setEmojiOpen(false) }}>
                    {emoji}
                  </button>
                ))}
              </div>
            )}
            {stickerOpen && (
              <div className="chat-popover sticker-popover">
                {['😀', '😎', '🥳', '👍', '❤️', '🔥'].map((emoji, i) => (
                  <button key={emoji} onClick={() => { appendMessage({ id: Date.now(), direction: 'outgoing', kind: 'sticker', text: emoji }); setStickerOpen(false) }}>
                    <span>{emoji}</span>
                    <small>Sticker {i + 1}</small>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

function WalletPage() {
  const [mainBalance, setMainBalance] = useState(673412.66)
  const [walletBalance, setWalletBalance] = useState(824571.93)
  const [payments, setPayments] = useState<PaymentRecord[]>(initialPayments)
  const [historyPeriod, setHistoryPeriod] = useState<Period>('Daily')
  const [walletModal, setWalletModal] = useState<'' | 'Top Up' | 'Withdraw'>('')
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState('MasterCard 404')
  const { notice, showToast } = useToast()

  const visiblePayments = payments.filter((p) => historyPeriod === 'Monthly' || p.period === historyPeriod || (historyPeriod === 'Weekly' && p.period === 'Daily'))

  const submitWalletAction = () => {
    const value = Number(amount)
    if (!Number.isFinite(value) || value <= 0) return
    if (walletModal === 'Withdraw' && value > walletBalance) {
      showToast('Insufficient wallet balance')
      return
    }
    if (walletModal === 'Top Up') {
      setMainBalance((b) => b + value)
      setWalletBalance((b) => b + value)
    } else {
      setMainBalance((b) => Math.max(0, b - value))
      setWalletBalance((b) => Math.max(0, b - value))
    }
    setPayments((list) => [
      {
        id: Date.now(),
        name: walletModal === 'Top Up' ? 'Wallet Top Up' : 'Bank Withdrawal',
        channel: 'Transfer',
        amount: value,
        card: method,
        status: 'Completed',
        period: 'Daily',
        avatar: 47,
      },
      ...list,
    ])
    showToast(`${walletModal} of $${value.toLocaleString()} completed`)
    setWalletModal('')
    setAmount('')
  }

  return (
    <div className="sedap-content">
      {notice && <div className="toast">{notice}</div>}
      <div className="wallet-grid">
        <section className="wallet-main">
          <div className="sedap-card main-balance">
            <b>Main Balance</b>
            <strong>${mainBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
            <span>VALID THRU 08/21 &nbsp;&nbsp; CARD HOLDER Samantha Anderson &nbsp;&nbsp; **** 1234</span>
          </div>
          <div className="sedap-card earning-category">
            <div className="sedap-card-head">
              <h2>Earning Category</h2>
              <EllipsisVertical size={16} />
            </div>
            <div className="earning-donut">
              <div className="donut" />
              <div className="earning-bars">
                <div className="earning-bar-row"><span><b>Income</b><small>30%</small></span><div><i style={{ width: '30%', background: '#00b98e' }} /></div></div>
                <div className="earning-bar-row"><span><b>Expense</b><small>30%</small></span><div><i style={{ width: '30%', background: '#ff6161' }} /></div></div>
                <div className="earning-bar-row"><span><b>Net Profit</b><small>40%</small></span><div><i style={{ width: '40%', background: '#ffc400' }} /></div></div>
              </div>
            </div>
          </div>
          <div className="sedap-card payment-history">
            <div className="sedap-card-head">
              <div>
                <h2>Payment History</h2>
                <p>Recent incoming and outgoing transactions</p>
              </div>
              <div className="mini-tabs">
                {(['Monthly', 'Weekly', 'Daily'] as const).map((tab) => (
                  <button key={tab} className={historyPeriod === tab ? 'active' : ''} onClick={() => setHistoryPeriod(tab)}>
                    {tab === 'Daily' ? 'Today' : tab}
                  </button>
                ))}
              </div>
            </div>
            {visiblePayments.map((row, i) => (
              <div className={`payment-row ${i === 1 ? 'expanded' : ''}`} key={row.id}>
                <img src={`https://i.pravatar.cc/80?img=${row.avatar}`} alt={row.name} />
                <strong>{row.name}</strong>
                <span>{row.channel}</span>
                <b>${row.amount.toLocaleString()}</b>
                <span>{row.card}</span>
                <em className={row.status.toLowerCase()}>{row.status}</em>
              </div>
            ))}
          </div>
        </section>
        <aside className="wallet-side">
          <div className="balance-wallet">
            <b>▮▮</b>
            <strong>${walletBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
            <span>Wallet Balance</span>
            <small>+0.8% than last week</small>
            <div>
              <button onClick={() => { setWalletModal('Top Up'); setAmount('') }}>
                ▣<br />Top Up
              </button>
              <button onClick={() => { setWalletModal('Withdraw'); setAmount('') }}>
                ⊕<br />Withdraw
              </button>
            </div>
          </div>
          <div className="sedap-card invoices">
            <h2>Invoices Sent</h2>
            <p>Latest billing invoices sent to partners</p>
            {['Stevan Store', 'David Ignis', 'Olivia Johan', 'Melanie Wong'].map((name, i) => (
              <div className="invoice-row" key={name}>
                <img src={`https://i.pravatar.cc/70?img=${i + 20}`} alt={name} />
                <div>
                  <strong>{name}</strong>
                  <span>{i + 1}h ago</span>
                </div>
                <b>${[562, 672, 769, 745][i]}</b>
              </div>
            ))}
          </div>
        </aside>
      </div>
      {walletModal && (
        <div className="modal-backdrop" onMouseDown={() => setWalletModal('')}>
          <div className="simple-modal" onMouseDown={(event) => event.stopPropagation()}>
            <h2>{walletModal}</h2>
            <label>
              Amount
              <input type="number" min="1" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0.00" />
            </label>
            <label>
              Payment method
              <select value={method} onChange={(event) => setMethod(event.target.value)}>
                <option value="MasterCard 404">MasterCard **** 404</option>
                <option value="Visa 1234">Visa **** 1234</option>
              </select>
            </label>
            <div>
              <button className="outline-danger" onClick={() => setWalletModal('')}>Cancel</button>
              <button className="sedap-primary" disabled={!amount || Number(amount) <= 0} onClick={submitWalletAction}>
                {walletModal}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function SettingsPage({
  restaurantName,
  onChangeRestaurantName,
}: {
  restaurantName: string
  onChangeRestaurantName: (value: string) => void
}) {
  const [tab, setTab] = useState<'General' | 'Notifications' | 'Security' | 'Payments'>('General')
  const [email, setEmail] = useState('hello@sedap.restaurant')
  const [phone, setPhone] = useState('+1 555 010 2468')
  const [address, setAddress] = useState('24 Sunset Avenue, London')
  const [notifications, setNotifications] = useState(['Order notifications', 'Low stock alerts', 'Daily report'])
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [twoFactor, setTwoFactor] = useState(false)
  const [paymentModal, setPaymentModal] = useState(false)
  const { notice, showToast } = useToast()

  const save = () => showToast('Settings saved successfully')

  return (
    <div className="sedap-content">
      {notice && <div className="toast">{notice}</div>}
      <PageHeader title="Settings" subtitle="Configure your restaurant preferences" action="Save changes" onAction={save} />
      <div className="settings-layout">
        <aside className="sedap-card settings-menu">
          {(['General', 'Notifications', 'Security', 'Payments'] as const).map((item) => (
            <button key={item} className={tab === item ? 'active' : ''} onClick={() => setTab(item)}>
              {item}
              <ChevronRight size={15} />
            </button>
          ))}
        </aside>
        <section className="sedap-card settings-panel">
          <h2>{tab} settings</h2>
          {tab === 'General' && (
            <div className="settings-form">
              <label>Restaurant name<input value={restaurantName} onChange={(event) => onChangeRestaurantName(event.target.value)} /></label>
              <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
              <label>Phone<input value={phone} onChange={(event) => setPhone(event.target.value)} /></label>
              <label>Address<input value={address} onChange={(event) => setAddress(event.target.value)} /></label>
            </div>
          )}
          {tab === 'Notifications' && (
            <div className="settings-options">
              {['Order notifications', 'Low stock alerts', 'Daily report', 'Customer reviews'].map((item) => (
                <label key={item}>
                  <span>{item}</span>
                  <input
                    type="checkbox"
                    checked={notifications.includes(item)}
                    onChange={() =>
                      setNotifications((items) => (items.includes(item) ? items.filter((value) => value !== item) : [...items, item]))
                    }
                  />
                </label>
              ))}
            </div>
          )}
          {tab === 'Security' && (
            <div className="security-settings">
              <div>
                <div>
                  <strong>Password</strong>
                  <p>Last changed 3 months ago</p>
                </div>
                <button className="secondary-button" onClick={() => setPasswordOpen(true)}>Change password</button>
              </div>
              <div>
                <div>
                  <strong>Two-factor authentication</strong>
                  <p>Add an extra verification step</p>
                </div>
                <label className="security-switch">
                  <input type="checkbox" checked={twoFactor} onChange={(event) => setTwoFactor(event.target.checked)} />
                  <span />
                </label>
              </div>
            </div>
          )}
          {tab === 'Payments' && (
            <div className="payment-settings">
              <div className="payment-card-row"><strong>MasterCard</strong><span>**** **** **** 404</span><button onClick={() => setPaymentModal(true)}>Edit</button></div>
              <div className="payment-card-row"><strong>Visa</strong><span>**** **** **** 1234</span><button onClick={() => setPaymentModal(true)}>Edit</button></div>
              <button className="sedap-primary" onClick={() => setPaymentModal(true)}>
                <Plus size={15} /> Add payment method
              </button>
            </div>
          )}
        </section>
      </div>
      {passwordOpen && (
        <div className="modal-backdrop" onMouseDown={() => setPasswordOpen(false)}>
          <div className="simple-modal" onMouseDown={(event) => event.stopPropagation()}>
            <h2>Change password</h2>
            <label>Current password<input type="password" /></label>
            <label>New password<input type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} /></label>
            <label>Confirm password<input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} /></label>
            <div>
              <button className="outline-danger" onClick={() => setPasswordOpen(false)}>Cancel</button>
              <button
                className="sedap-primary"
                onClick={() => {
                  if (!newPassword || newPassword !== confirmPassword) {
                    showToast('Passwords do not match')
                    return
                  }
                  setPasswordOpen(false)
                  setNewPassword('')
                  setConfirmPassword('')
                  showToast('Password updated successfully')
                }}
              >
                Update password
              </button>
            </div>
          </div>
        </div>
      )}
      {paymentModal && (
        <div className="modal-backdrop" onMouseDown={() => setPaymentModal(false)}>
          <div className="simple-modal" onMouseDown={(event) => event.stopPropagation()}>
            <h2>Payment method</h2>
            <label>Card number<input placeholder="**** **** **** 1234" /></label>
            <label>Cardholder name<input defaultValue={restaurantName} /></label>
            <div>
              <button className="outline-danger" onClick={() => setPaymentModal(false)}>Cancel</button>
              <button
                className="sedap-primary"
                onClick={() => {
                  setPaymentModal(false)
                  save()
                }}
              >
                Save card
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App

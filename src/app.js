const API_BASE_URL = 'http://localhost:3000';
const CART_STORAGE_KEY = 'afterSchoolCourseCart';

function readSavedCart() {
  try {
    const cart = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) || '[]');
    return Array.isArray(cart) ? cart.filter((item) => item && item.lesson && item.lesson._id && Number.isInteger(item.quantity) && item.quantity > 0) : [];
  } catch (error) {
    return [];
  }
}

const { createApp } = Vue;

createApp({
  data() {
    return {
      lessons: [], searchResults: null, cart: readSavedCart(), page: 'home',
      isLoading: true, isSearching: false, isSubmitting: false, errorMessage: '', searchError: '',
      checkoutError: '', checkoutMessage: '', paymentNotice: '', toastMessage: '', toastTimer: null,
      searchQuery: '', selectedTeacher: 'all', sortBy: 'topic', sortDirection: 'asc',
      customerName: '', customerPhone: '', confirmation: null
    };
  },
  computed: {
    cartCount() { return this.cart.reduce((total, item) => total + item.quantity, 0); },
    cartTotal() { return this.cart.reduce((total, item) => total + Number(item.lesson.price) * item.quantity, 0); },
    canCheckout() { return this.cart.length > 0 && !this.isSubmitting && /^[A-Za-z]+$/.test(this.customerName) && /^\d+$/.test(this.customerPhone); },
    teacherOptions() {
      return [...new Set(this.lessons.filter((lesson) => lesson.teacher).map((lesson) => `${lesson.teacher.firstName} ${lesson.teacher.lastName}`.trim()))].sort();
    },
    visibleLessons() {
      const source = this.searchResults === null ? this.lessons : this.searchResults;
      return source.filter((lesson) => this.selectedTeacher === 'all' || (lesson.teacher && `${lesson.teacher.firstName} ${lesson.teacher.lastName}`.trim() === this.selectedTeacher)).slice().sort((first, second) => {
        const firstValue = this.sortBy === 'space' ? this.availablePlaces(first) : first[this.sortBy];
        const secondValue = this.sortBy === 'space' ? this.availablePlaces(second) : second[this.sortBy];
        const result = typeof firstValue === 'number' && typeof secondValue === 'number' ? firstValue - secondValue : String(firstValue || '').localeCompare(String(secondValue || ''), undefined, { sensitivity: 'base' });
        return this.sortDirection === 'desc' ? -result : result;
      });
    }
  },
  mounted() { this.loadLessons(); },
  methods: {
    toggleCart() {
      if (this.page !== 'cart' && !this.cartCount) return;
      this.page = this.page === 'cart' ? 'home' : 'cart';
      window.scrollTo(0, 0);
    },
    returnToClasses() { this.page = 'home'; window.scrollTo(0, 0); },
    async goToSection(sectionId) {
      this.page = 'home';
      await this.$nextTick();
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    async loadLessons() {
      this.isLoading = true;
      this.errorMessage = '';
      try {
        const response = await fetch(`${API_BASE_URL}/lessons`);
        if (!response.ok) throw new Error('Could not load classes.');
        this.lessons = await response.json();
        this.searchResults = null;
        this.cart = this.cart.map((item) => ({ ...item, lesson: this.lessons.find((lesson) => lesson._id === item.lesson._id) || item.lesson }));
        this.saveCart();
      } catch (error) {
        this.errorMessage = 'Could not reach the API at localhost:3000. Start Express, then try again.';
      } finally { this.isLoading = false; }
    },
    async searchLessons() {
      this.searchError = '';
      if (!this.searchQuery.trim()) { this.searchResults = null; return; }
      this.isSearching = true;
      try {
        const response = await fetch(`${API_BASE_URL}/search?q=${encodeURIComponent(this.searchQuery.trim())}`);
        if (!response.ok) throw new Error('The search request failed. Try again.');
        this.searchResults = await response.json();
      } catch (error) { this.searchError = error.message; }
      finally { this.isSearching = false; }
    },
    clearFilters() { this.searchQuery = ''; this.searchResults = null; this.selectedTeacher = 'all'; this.sortBy = 'topic'; this.sortDirection = 'asc'; this.searchError = ''; },
    availablePlaces(lesson) {
      const latest = this.lessons.find((item) => item._id === lesson._id) || lesson;
      const inCart = this.cart.filter((item) => item.lesson._id === lesson._id).reduce((sum, item) => sum + item.quantity, 0);
      return Math.max(0, Number(latest.space || 0) - inCart);
    },
    addToCart(lesson) {
      if (this.availablePlaces(lesson) <= 0) return;
      const saved = this.cart.find((item) => item.lesson._id === lesson._id);
      if (saved) saved.quantity += 1;
      else this.cart.push({ lesson, quantity: 1 });
      this.saveCart();
      this.showToast(`${lesson.topic} added to your cart. Places are confirmed at checkout.`);
    },
    removeFromCart(cartItem) { this.cart = this.cart.filter((item) => item !== cartItem); this.checkoutError = ''; this.saveCart(); },
    saveCart() {
      try { window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(this.cart)); }
      catch (error) { this.checkoutError = 'Your browser could not save the cart. Keep this page open.'; }
    },
    cartItemKey(item) { return item.lessonId || item.lesson?._id || item.topic; },
    formatPrice(amount) { return `£${Number(amount).toFixed(2)}`; },
    formatTime(time) {
      if (!time) return '';
      const [hours, minutes] = time.split(':').map(Number);
      const date = new Date(); date.setHours(hours, minutes, 0, 0);
      return date.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' });
    },
    formatDateLabel(value) {
      return value ? new Date(`${value}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '';
    },
    getImageUrl(imagePath) { return !imagePath ? '' : imagePath.startsWith('http') ? imagePath : `${API_BASE_URL}${imagePath.startsWith('/') ? imagePath : `/${imagePath}`}`; },
    showToast(message) { this.toastMessage = message; window.clearTimeout(this.toastTimer); this.toastTimer = window.setTimeout(() => { this.toastMessage = ''; }, 4200); },
    showPaymentNotice(method) { this.paymentNotice = `${method} is a visual demo only; no payment is taken.`; },
    async submitOrder() {
      if (!this.canCheckout) return;
      this.checkoutError = '';
      this.isSubmitting = true;
      const orderDetails = {
        name: this.customerName, phone: this.customerPhone,
        items: this.cart.map((item) => ({ lessonId: item.lesson._id, topic: item.lesson.topic, price: Number(item.lesson.price), quantity: item.quantity, startDate: item.lesson.startDate, schedule: item.lesson.schedule }))
      };
      try {
        const response = await fetch(`${API_BASE_URL}/orders`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: orderDetails.name, phone: orderDetails.phone, lessons: orderDetails.items.map((item) => ({ lessonId: item.lessonId, spaces: item.quantity })) }) });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error || 'The booking could not be saved. Try again.');
        this.confirmation = { ...orderDetails, total: orderDetails.items.reduce((sum, item) => sum + item.price * item.quantity, 0), orderId: result.orderId };
        this.page = 'confirmation';
        this.cart = [];
        this.saveCart();
        this.customerName = ''; this.customerPhone = '';
        this.showToast('Your booking is confirmed.');
        const syncResults = await Promise.all((result.spaceUpdates || []).map((update) => fetch(`${API_BASE_URL}/lessons/${update.lessonId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId: result.orderId }) }).then((syncResponse) => syncResponse.ok).catch(() => false)));
        this.checkoutMessage = syncResults.some((success) => !success) ? 'Your booking is saved and availability is correct, but the lesson record could not be synchronised. Contact the site administrator.' : '';
        await this.loadLessons();
      } catch (error) {
        this.checkoutError = error.message || 'The booking could not be saved. Try again.';
        await this.loadLessons();
      } finally { this.isSubmitting = false; }
    }
  }
}).mount('#app');

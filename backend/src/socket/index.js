module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Join user-specific room for private notifications
    socket.on('join', (userId) => {
      socket.join(`user_${userId}`);
      console.log(`👤 User ${userId} joined room`);
    });

    // Leave user room on disconnect
    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });

    // Admin: simulate real-time price updates every 30s
    socket.on('subscribe:prices', () => {
      socket.join('price_subscribers');
      console.log(`📈 ${socket.id} subscribed to price updates`);
    });

    socket.on('unsubscribe:prices', () => {
      socket.leave('price_subscribers');
    });
  });

  // Simulate live price fluctuations every 20 seconds
  const commodities = ['Tomato', 'Onion', 'Potato', 'Rice', 'Wheat', 'Cotton', 'Soybean', 'Sugarcane'];
  const markets = ['Azadpur', 'Vashi', 'APMC Mumbai', 'Koyambedu', 'Gudimalkapur'];
  const states = ['Delhi', 'Maharashtra', 'Tamil Nadu', 'Telangana', 'Karnataka'];

  setInterval(() => {
    const commodity = commodities[Math.floor(Math.random() * commodities.length)];
    const market = markets[Math.floor(Math.random() * markets.length)];
    const state = states[Math.floor(Math.random() * states.length)];
    const base = Math.random() * 3000 + 500;
    const priceUpdate = {
      commodity,
      market,
      state,
      minPrice: Math.round(base * 0.85),
      maxPrice: Math.round(base * 1.15),
      modalPrice: Math.round(base),
      unit: 'quintal',
      date: new Date(),
      _id: `live_${Date.now()}`,
    };
    io.to('price_subscribers').emit('price:live', priceUpdate);
  }, 20000);
};

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*', // Allow all origins for robust local development connectivity
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'PUT']
  }
});

const prisma = new PrismaClient();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

/**
 * ============================================================================
 * HELPER: Fetch and Map Full DB State (Frontend-compatible)
 * ============================================================================
 * Queries the database for all tables and active tickets, mapping the relational
 * field names (such as dishId) back to standard frontend property names (like id).
 */
async function getFullState() {
  const tables = await prisma.table.findMany({
    orderBy: { id: 'asc' },
    include: { orderItems: true }
  });

  const tickets = await prisma.kitchenTicket.findMany({
    orderBy: { createdAt: 'asc' },
    include: { items: true }
  });

  // Map database OrderItem models to match the expected format of the frontend
  const mappedTables = tables.map(table => ({
    id: table.id,
    name: table.name,
    seats: table.seats,
    status: table.status,
    discountCode: table.discountCode,
    serviceChargeEnabled: table.serviceChargeEnabled,
    orderItems: table.orderItems.map(item => ({
      id: item.dishId, // Key compatibility mapping: frontend needs dish ID here
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      modifier: item.modifier
    }))
  }));

  // Map database TicketItem models to match the expected format of the frontend KDS
  const mappedTickets = tickets.map(ticket => ({
    id: ticket.id,
    tableId: ticket.tableId,
    tableName: ticket.tableName,
    status: ticket.status,
    createdAt: ticket.createdAt.toISOString(),
    items: ticket.items.map(item => ({
      id: item.dishId, // Key compatibility mapping: frontend needs dish ID here
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      modifier: item.modifier
    }))
  }));

  return { tables: mappedTables, tickets: mappedTickets };
}

/**
 * Broadcasts the updated full state to all connected terminals
 */
async function broadcastState() {
  try {
    const fullState = await getFullState();
    io.emit('state_update', fullState);
  } catch (error) {
    console.error('Error broadcasting state:', error);
  }
}

/**
 * ============================================================================
 * REST API ENDPOINTS
 * ============================================================================
 */

// Fetch full state (initial load mount)
app.get('/api/tables', async (req, res) => {
  try {
    const fullState = await getFullState();
    res.json(fullState);
  } catch (error) {
    console.error('Error fetching tables state:', error);
    res.status(500).json({ error: 'Failed to retrieve tables and tickets' });
  }
});

// 1. OPEN_TABLE: Open table status to 'ordering'
app.post('/api/tables/open', async (req, res) => {
  try {
    const { tableId } = req.body;
    await prisma.table.update({
      where: { id: parseInt(tableId) },
      data: { status: 'ordering' }
    });
    await broadcastState();
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to open table' });
  }
});

// 2. ADD_TO_ORDER: Add item to cart or increment quantity
app.post('/api/orders/add', async (req, res) => {
  try {
    const { tableId, item } = req.body;
    const tId = parseInt(tableId);
    const dId = String(item.id);

    const existingItem = await prisma.orderItem.findFirst({
      where: { tableId: tId, dishId: dId }
    });

    if (existingItem) {
      await prisma.orderItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + 1 }
      });
    } else {
      await prisma.orderItem.create({
        data: {
          dishId: dId,
          name: item.name,
          price: parseFloat(item.price),
          quantity: 1,
          modifier: '',
          tableId: tId
        }
      });
    }
    await broadcastState();
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to add item to order' });
  }
});

// 3. REMOVE_FROM_ORDER: Completely delete item from table's cart
app.post('/api/orders/remove', async (req, res) => {
  try {
    const { tableId, itemId } = req.body;
    const tId = parseInt(tableId);
    const dId = String(itemId);

    await prisma.orderItem.deleteMany({
      where: { tableId: tId, dishId: dId }
    });

    await broadcastState();
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to remove item from order' });
  }
});

// 4. UPDATE_QUANTITY: Increment or decrement quantity
app.post('/api/orders/quantity', async (req, res) => {
  try {
    const { tableId, itemId, delta } = req.body;
    const tId = parseInt(tableId);
    const dId = String(itemId);
    const change = parseInt(delta);

    const existingItem = await prisma.orderItem.findFirst({
      where: { tableId: tId, dishId: dId }
    });

    if (existingItem) {
      const newQty = existingItem.quantity + change;
      if (newQty <= 0) {
        await prisma.orderItem.delete({
          where: { id: existingItem.id }
        });
      } else {
        await prisma.orderItem.update({
          where: { id: existingItem.id },
          data: { quantity: newQty }
        });
      }
    }
    await broadcastState();
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update item quantity' });
  }
});

// 5. SET_MODIFIER: Set custom chef cooking notes
app.patch('/api/orders/modifier', async (req, res) => {
  try {
    const { tableId, itemId, modifier } = req.body;
    const tId = parseInt(tableId);
    const dId = String(itemId);

    const existingItem = await prisma.orderItem.findFirst({
      where: { tableId: tId, dishId: dId }
    });

    if (existingItem) {
      await prisma.orderItem.update({
        where: { id: existingItem.id },
        data: { modifier: String(modifier) }
      });
    }
    await broadcastState();
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to set chef modifier' });
  }
});

// 6. SEND_TO_KITCHEN: Push cart to kitchen display system ticket
app.post('/api/kitchen/push', async (req, res) => {
  try {
    const { tableId } = req.body;
    const tId = parseInt(tableId);

    const table = await prisma.table.findUnique({
      where: { id: tId },
      include: { orderItems: true }
    });

    if (!table || table.orderItems.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    // Get all existing kitchen tickets for this table to calculate what was already served
    const existingTickets = await prisma.kitchenTicket.findMany({
      where: { tableId: tId },
      include: { items: true }
    });

    // Group and sum up served ticket quantities
    const servedQuantities = {};
    existingTickets.forEach(ticket => {
      if (ticket.status === 'served') {
        ticket.items.forEach(item => {
          servedQuantities[item.dishId] = (servedQuantities[item.dishId] || 0) + item.quantity;
        });
      }
    });

    // Compare with current cart quantities to find what still needs to be prepared (not served yet)
    const remainingItems = [];
    table.orderItems.forEach(item => {
      const servedQty = servedQuantities[item.dishId] || 0;
      const remainingQty = item.quantity - servedQty;
      if (remainingQty > 0) {
        remainingItems.push({
          dishId: item.dishId,
          name: item.name,
          price: item.price,
          quantity: remainingQty,
          modifier: item.modifier
        });
      }
    });

    if (remainingItems.length === 0) {
      return res.status(400).json({ error: 'No new items to send to the kitchen' });
    }

    // Check if there's currently an active cooking ticket
    const cookingTicket = existingTickets.find(ticket => ticket.status === 'cooking');

    if (cookingTicket) {
      // Clear old ticket items first to refresh
      await prisma.ticketItem.deleteMany({
        where: { ticketId: cookingTicket.id }
      });

      await prisma.ticketItem.createMany({
        data: remainingItems.map(item => ({
          dishId: item.dishId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          modifier: item.modifier,
          ticketId: cookingTicket.id
        }))
      });

      // Refresh the stopwatch timer start timestamp
      await prisma.kitchenTicket.update({
        where: { id: cookingTicket.id },
        data: { createdAt: new Date() }
      });
    } else {
      const ticketId = `TK-${tId}-${Date.now().toString().slice(-4)}`;
      await prisma.kitchenTicket.create({
        data: {
          id: ticketId,
          tableId: tId,
          tableName: table.name,
          status: 'cooking',
          createdAt: new Date(),
          items: {
            create: remainingItems.map(item => ({
              dishId: item.dishId,
              name: item.name,
              price: item.price,
              quantity: item.quantity,
              modifier: item.modifier
            }))
          }
        }
      });
    }

    // Set table status to cooking
    await prisma.table.update({
      where: { id: tId },
      data: { status: 'cooking' }
    });

    await broadcastState();
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to send order to kitchen' });
  }
});

// 7. SERVE_ITEM: Mark kitchen ticket as served
app.post('/api/kitchen/serve', async (req, res) => {
  try {
    const { ticketId } = req.body;
    const ticket = await prisma.kitchenTicket.findUnique({
      where: { id: String(ticketId) }
    });

    if (ticket) {
      await prisma.kitchenTicket.update({
        where: { id: ticket.id },
        data: { status: 'served' }
      });

      await prisma.table.update({
        where: { id: ticket.tableId },
        data: { status: 'served' }
      });
    }
    await broadcastState();
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to serve order' });
  }
});

// 8. APPLY_DISCOUNT: Apply discount coupon code to table
app.post('/api/tables/discount', async (req, res) => {
  try {
    const { tableId, code } = req.body;
    await prisma.table.update({
      where: { id: parseInt(tableId) },
      data: { discountCode: String(code) }
    });
    await broadcastState();
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to apply discount' });
  }
});

// 9. TOGGLE_SERVICE_CHARGE: Toggle service charge for table
app.post('/api/tables/service-charge', async (req, res) => {
  try {
    const { tableId } = req.body;
    const tId = parseInt(tableId);

    const table = await prisma.table.findUnique({
      where: { id: tId }
    });

    if (table) {
      await prisma.table.update({
        where: { id: tId },
        data: { serviceChargeEnabled: !table.serviceChargeEnabled }
      });
    }
    await broadcastState();
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to toggle service charge' });
  }
});

// 10. PROCESS_BILLING: Mark table status as billing (rose pink indicator)
app.post('/api/tables/billing', async (req, res) => {
  try {
    const { tableId } = req.body;
    await prisma.table.update({
      where: { id: parseInt(tableId) },
      data: { status: 'billing' }
    });
    await broadcastState();
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to process billing' });
  }
});

// 11. CLEAR_TABLE: Settle bill and reset table
app.post('/api/billing/settle', async (req, res) => {
  try {
    const { tableId } = req.body;
    const tId = parseInt(tableId);

    // Delete cart order items
    await prisma.orderItem.deleteMany({
      where: { tableId: tId }
    });

    // Reset table status and variables
    await prisma.table.update({
      where: { id: tId },
      data: {
        status: 'available',
        discountCode: '',
        serviceChargeEnabled: true
      }
    });

    // Remove tickets that have been served for this table
    await prisma.kitchenTicket.deleteMany({
      where: { tableId: tId, status: 'served' }
    });

    await broadcastState();
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to settle and clear table' });
  }
});

/**
 * ============================================================================
 * DATABASE INITIALIZATION & SEEDING
 * ============================================================================
 */
async function initializeDatabase() {
  const tableCount = await prisma.table.count();
  if (tableCount === 0) {
    console.log('Database empty. Seeding DineFlow standard table layout...');
    const INITIAL_TABLES = [
      { id: 1, name: 'Table 1', seats: 2 },
      { id: 2, name: 'Table 2', seats: 2 },
      { id: 3, name: 'Table 3', seats: 4 },
      { id: 4, name: 'Table 4', seats: 4 },
      { id: 5, name: 'Table 5', seats: 6 },
      { id: 6, name: 'Table 6', seats: 6 },
      { id: 7, name: 'Table 7', seats: 8 },
      { id: 8, name: 'Table 8', seats: 8 },
      { id: 9, name: 'Table 9', seats: 4 },
      { id: 10, name: 'Table 10', seats: 4 },
      { id: 11, name: 'Table 11', seats: 2 },
      { id: 12, name: 'Table 12', seats: 10 }
    ];

    for (const tbl of INITIAL_TABLES) {
      await prisma.table.create({
        data: {
          id: tbl.id,
          name: tbl.name,
          seats: tbl.seats,
          status: 'available',
          discountCode: '',
          serviceChargeEnabled: true
        }
      });
    }
    console.log('Table layout seeded successfully!');
  }
}

/**
 * ============================================================================
 * SOCKET.IO CONNECTIONS & STARTUP
 * ============================================================================
 */
io.on('connection', (socket) => {
  console.log(`POS Terminal connected: ${socket.id}`);

  // Send immediate state update to newly connected terminal
  getFullState()
    .then(fullState => {
      socket.emit('state_update', fullState);
    })
    .catch(err => console.error('Error sending initial socket state:', err));

  socket.on('disconnect', () => {
    console.log(`Terminal disconnected: ${socket.id}`);
  });
});

// Run server
initializeDatabase()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`DineFlow Server running in real-time at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database seeding:', err);
  });

const express = require('express');
const router = express.Router();
const prisma = require('../db');
const auth = require('../middleware/auth');

// Apply auth middleware
router.use(auth);

// GET all sessions for the user, with optional skillId filter
router.get('/', async (req, res) => {
  try {
    const { skillId } = req.query;

    const whereClause = { userId: req.userId };
    if (skillId) {
      whereClause.skillId = skillId;
    }

    const sessions = await prisma.session.findMany({
      where: whereClause,
      include: {
        skill: {
          select: {
            name: true,
            category: true,
            color: true,
            icon: true
          }
        }
      },
      orderBy: { date: 'desc' }
    });

    return res.json(sessions);
  } catch (error) {
    console.error('Error fetching sessions:', error);
    return res.status(500).json({ error: 'Internal server error while fetching sessions.' });
  }
});

// POST create a session
router.post('/', async (req, res) => {
  try {
    const { duration, notes, date, skillId } = req.body;

    // Validate input
    if (duration === undefined || !date || !skillId) {
      return res.status(400).json({ error: 'Duration, date, and skillId are required.' });
    }

    if (typeof duration !== 'number' || duration <= 0) {
      return res.status(400).json({ error: 'Duration must be a positive number of minutes.' });
    }

    // Verify the skill exists and belongs to the logged-in user
    const skill = await prisma.skill.findUnique({
      where: { id: skillId }
    });

    if (!skill) {
      return res.status(404).json({ error: 'Skill not found.' });
    }

    if (skill.userId !== req.userId) {
      return res.status(403).json({ error: 'Forbidden. You do not own the specified skill.' });
    }

    const sessionDate = new Date(date);
    if (isNaN(sessionDate.getTime())) {
      return res.status(400).json({ error: 'Invalid date format.' });
    }

    const newSession = await prisma.session.create({
      data: {
        duration,
        notes,
        date: sessionDate,
        skillId,
        userId: req.userId
      },
      include: {
        skill: {
          select: {
            name: true,
            category: true,
            color: true,
            icon: true
          }
        }
      }
    });

    return res.status(201).json(newSession);
  } catch (error) {
    console.error('Error creating session:', error);
    return res.status(500).json({ error: 'Internal server error while creating session.' });
  }
});

// PUT update a session
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { duration, notes, date, skillId } = req.body;

    // Verify session exists and belongs to user
    const session = await prisma.session.findUnique({
      where: { id }
    });

    if (!session) {
      return res.status(404).json({ error: 'Session not found.' });
    }

    if (session.userId !== req.userId) {
      return res.status(403).json({ error: 'Forbidden. You do not own this session.' });
    }

    // Prepare update data
    const updateData = {};

    if (duration !== undefined) {
      if (typeof duration !== 'number' || duration <= 0) {
        return res.status(400).json({ error: 'Duration must be a positive number of minutes.' });
      }
      updateData.duration = duration;
    }

    if (notes !== undefined) {
      updateData.notes = notes;
    }

    if (date !== undefined) {
      const sessionDate = new Date(date);
      if (isNaN(sessionDate.getTime())) {
        return res.status(400).json({ error: 'Invalid date format.' });
      }
      updateData.date = sessionDate;
    }

    if (skillId !== undefined) {
      // Verify updated skill exists and belongs to user
      const skill = await prisma.skill.findUnique({
        where: { id: skillId }
      });

      if (!skill) {
        return res.status(404).json({ error: 'Skill not found.' });
      }

      if (skill.userId !== req.userId) {
        return res.status(403).json({ error: 'Forbidden. You do not own the specified skill.' });
      }

      updateData.skillId = skillId;
    }

    const updatedSession = await prisma.session.update({
      where: { id },
      data: updateData,
      include: {
        skill: {
          select: {
            name: true,
            category: true,
            color: true,
            icon: true
          }
        }
      }
    });

    return res.json(updatedSession);
  } catch (error) {
    console.error('Error updating session:', error);
    return res.status(500).json({ error: 'Internal server error while updating session.' });
  }
});

// DELETE a session
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Verify session exists and belongs to user
    const session = await prisma.session.findUnique({
      where: { id }
    });

    if (!session) {
      return res.status(404).json({ error: 'Session not found.' });
    }

    if (session.userId !== req.userId) {
      return res.status(403).json({ error: 'Forbidden. You do not own this session.' });
    }

    await prisma.session.delete({
      where: { id }
    });

    return res.json({ message: 'Session deleted successfully.' });
  } catch (error) {
    console.error('Error deleting session:', error);
    return res.status(500).json({ error: 'Internal server error while deleting session.' });
  }
});

module.exports = router;

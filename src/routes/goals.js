const express = require('express');
const router = express.Router();
const prisma = require('../db');
const auth = require('../middleware/auth');

// Apply auth middleware
router.use(auth);

const ALLOWED_PROFICIENCIES = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'];

// GET all goals for the user
router.get('/', async (req, res) => {
  try {
    const goals = await prisma.goal.findMany({
      where: { userId: req.userId },
      include: {
        skill: {
          select: {
            name: true,
            category: true,
            color: true,
            icon: true,
            proficiency: true
          }
        }
      },
      orderBy: { targetDate: 'asc' }
    });

    return res.json(goals);
  } catch (error) {
    console.error('Error fetching goals:', error);
    return res.status(500).json({ error: 'Internal server error while fetching goals.' });
  }
});

// POST create a new goal
router.post('/', async (req, res) => {
  try {
    const { skillId, targetLevel, targetDate, achieved } = req.body;

    // Validate inputs
    if (!skillId || !targetLevel || !targetDate) {
      return res.status(400).json({ error: 'SkillId, targetLevel, and targetDate are required.' });
    }

    if (!ALLOWED_PROFICIENCIES.includes(targetLevel)) {
      return res.status(400).json({ error: `Invalid targetLevel. Must be one of: ${ALLOWED_PROFICIENCIES.join(', ')}` });
    }

    const date = new Date(targetDate);
    if (isNaN(date.getTime())) {
      return res.status(400).json({ error: 'Invalid targetDate format.' });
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

    const newGoal = await prisma.goal.create({
      data: {
        targetLevel,
        targetDate: date,
        achieved: achieved !== undefined ? achieved : false,
        skillId,
        userId: req.userId
      },
      include: {
        skill: {
          select: {
            name: true,
            category: true,
            color: true,
            icon: true,
            proficiency: true
          }
        }
      }
    });

    return res.status(201).json(newGoal);
  } catch (error) {
    console.error('Error creating goal:', error);
    return res.status(500).json({ error: 'Internal server error while creating goal.' });
  }
});

// PUT update a goal
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { skillId, targetLevel, targetDate, achieved } = req.body;

    // Verify goal exists and belongs to user
    const goal = await prisma.goal.findUnique({
      where: { id }
    });

    if (!goal) {
      return res.status(404).json({ error: 'Goal not found.' });
    }

    if (goal.userId !== req.userId) {
      return res.status(403).json({ error: 'Forbidden. You do not own this goal.' });
    }

    // Prepare update data
    const updateData = {};

    if (achieved !== undefined) {
      updateData.achieved = achieved;
    }

    if (targetLevel !== undefined) {
      if (!ALLOWED_PROFICIENCIES.includes(targetLevel)) {
        return res.status(400).json({ error: `Invalid targetLevel. Must be one of: ${ALLOWED_PROFICIENCIES.join(', ')}` });
      }
      updateData.targetLevel = targetLevel;
    }

    if (targetDate !== undefined) {
      const date = new Date(targetDate);
      if (isNaN(date.getTime())) {
        return res.status(400).json({ error: 'Invalid targetDate format.' });
      }
      updateData.targetDate = date;
    }

    if (skillId !== undefined) {
      // Verify skill exists and belongs to user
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

    const updatedGoal = await prisma.goal.update({
      where: { id },
      data: updateData,
      include: {
        skill: {
          select: {
            name: true,
            category: true,
            color: true,
            icon: true,
            proficiency: true
          }
        }
      }
    });

    return res.json(updatedGoal);
  } catch (error) {
    console.error('Error updating goal:', error);
    return res.status(500).json({ error: 'Internal server error while updating goal.' });
  }
});

// DELETE a goal
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Verify goal exists and belongs to user
    const goal = await prisma.goal.findUnique({
      where: { id }
    });

    if (!goal) {
      return res.status(404).json({ error: 'Goal not found.' });
    }

    if (goal.userId !== req.userId) {
      return res.status(403).json({ error: 'Forbidden. You do not own this goal.' });
    }

    await prisma.goal.delete({
      where: { id }
    });

    return res.json({ message: 'Goal deleted successfully.' });
  } catch (error) {
    console.error('Error deleting goal:', error);
    return res.status(500).json({ error: 'Internal server error while deleting goal.' });
  }
});

module.exports = router;

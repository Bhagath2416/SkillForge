const express = require('express');
const router = express.Router();
const prisma = require('../db');
const auth = require('../middleware/auth');

// Apply auth middleware to all skill routes
router.use(auth);

const ALLOWED_PROFICIENCIES = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT'];

// GET all skills for the authenticated user
router.get('/', async (req, res) => {
  try {
    const skills = await prisma.skill.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'desc' }
    });
    return res.json(skills);
  } catch (error) {
    console.error('Error fetching skills:', error);
    return res.status(500).json({ error: 'Internal server error while fetching skills.' });
  }
});

// POST create a new skill
router.post('/', async (req, res) => {
  try {
    const { name, category, color, icon, proficiency } = req.body;

    // Validate inputs
    if (!name || !category || !color || !icon || !proficiency) {
      return res.status(400).json({ error: 'All fields (name, category, color, icon, proficiency) are required.' });
    }

    if (!ALLOWED_PROFICIENCIES.includes(proficiency)) {
      return res.status(400).json({ error: `Invalid proficiency. Must be one of: ${ALLOWED_PROFICIENCIES.join(', ')}` });
    }

    const newSkill = await prisma.skill.create({
      data: {
        name,
        category,
        color,
        icon,
        proficiency,
        userId: req.userId
      }
    });

    return res.status(201).json(newSkill);
  } catch (error) {
    console.error('Error creating skill:', error);
    return res.status(500).json({ error: 'Internal server error while creating skill.' });
  }
});

// PUT update a skill
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, color, icon, proficiency } = req.body;

    // Check if skill exists and belongs to the user
    const skill = await prisma.skill.findUnique({
      where: { id }
    });

    if (!skill) {
      return res.status(404).json({ error: 'Skill not found.' });
    }

    if (skill.userId !== req.userId) {
      return res.status(403).json({ error: 'Forbidden. You do not own this skill.' });
    }

    // Validate proficiency if provided
    if (proficiency && !ALLOWED_PROFICIENCIES.includes(proficiency)) {
      return res.status(400).json({ error: `Invalid proficiency. Must be one of: ${ALLOWED_PROFICIENCIES.join(', ')}` });
    }

    const updatedSkill = await prisma.skill.update({
      where: { id },
      data: {
        name: name !== undefined ? name : skill.name,
        category: category !== undefined ? category : skill.category,
        color: color !== undefined ? color : skill.color,
        icon: icon !== undefined ? icon : skill.icon,
        proficiency: proficiency !== undefined ? proficiency : skill.proficiency
      }
    });

    return res.json(updatedSkill);
  } catch (error) {
    console.error('Error updating skill:', error);
    return res.status(500).json({ error: 'Internal server error while updating skill.' });
  }
});

// DELETE a skill
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if skill exists and belongs to the user
    const skill = await prisma.skill.findUnique({
      where: { id }
    });

    if (!skill) {
      return res.status(404).json({ error: 'Skill not found.' });
    }

    if (skill.userId !== req.userId) {
      return res.status(403).json({ error: 'Forbidden. You do not own this skill.' });
    }

    await prisma.skill.delete({
      where: { id }
    });

    return res.json({ message: 'Skill deleted successfully.' });
  } catch (error) {
    console.error('Error deleting skill:', error);
    return res.status(500).json({ error: 'Internal server error while deleting skill.' });
  }
});

module.exports = router;

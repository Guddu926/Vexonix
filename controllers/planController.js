import Plan from '../models/Plan.js';
import User from '../models/User.js';

// @desc Get all plans
export const getPlans = async (req, res) => {
  const plans = await Plan.find({ isActive: true });
  res.json(plans);
};

// @desc Buy a plan (Dummy payment for now)
export const purchasePlan = async (req, res) => {
  const { planId } = req.body;
  try {
    const plan = await Plan.findById(planId);
    if (!plan) return res.status(404).json({ message: 'Plan not found' });

    const user = await User.findById(req.user._id);
    user.plan = plan.name;
    await user.save();

    res.json({ message: `Successfully purchased ${plan.name} plan`, plan: user.plan });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
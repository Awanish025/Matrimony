import { MembershipPlan } from '../models/MembershipPlan.js';
import { getDbStatus } from '../config/db.js';
import { SEED_PLANS } from '../utils/seedData.js';

export async function getMembershipPlans(req, res, next) {
  try {
    if (getDbStatus()) {
      const plans = await MembershipPlan.find({ isActive: true }).sort({ priceInr: 1 });
      return res.status(200).json({
        success: true,
        data: plans,
      });
    }

    return res.status(200).json({
      success: true,
      data: SEED_PLANS,
    });
  } catch (err) {
    next(err);
  }
}

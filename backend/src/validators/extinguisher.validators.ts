import { body } from 'express-validator';

const extinguisherTypes = ['DRY_POWDER', 'CO2', 'FOAM', 'WATER', 'WET_CHEMICAL', 'CLEAN_AGENT'];

export const createExtinguisherValidator = [
  body('customerId').trim().notEmpty().withMessage('Customer ID is required'),
  body('serialNumber').trim().notEmpty().withMessage('Serial number is required'),
  body('type')
    .trim()
    .isIn(extinguisherTypes)
    .withMessage(`Type must be one of: ${extinguisherTypes.join(', ')}`),
  body('purchaseDate').isISO8601().withMessage('Valid purchase date is required'),
  body('expiryDate')
    .isISO8601()
    .withMessage('Valid expiry date is required')
    .custom((expiryDate, { req }) => {
      if (new Date(expiryDate) <= new Date(req.body.purchaseDate)) {
        throw new Error('Expiry date must be after purchase date');
      }
      return true;
    }),
  body('notes').optional().trim(),
];

export const updateExtinguisherValidator = [
  body('serialNumber').optional().trim().notEmpty(),
  body('type').optional().isIn(extinguisherTypes).withMessage('Invalid extinguisher type'),
  body('purchaseDate').optional().isISO8601().withMessage('Valid purchase date required'),
  body('expiryDate').optional().isISO8601().withMessage('Valid expiry date required'),
  body('notes').optional().trim(),
];

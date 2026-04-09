import { Router } from 'express';
import productController from '../controllers/product.controller';
import { authenticate } from '../middleware/auth';
import { superAdminOnly, merchantOnly } from '../middleware/rbac';
import { paginationValidation, idParamValidation } from '../middleware/validate';

const router = Router();

router.use(authenticate);

router.get('/', paginationValidation, productController.getAllProducts.bind(productController));
router.get('/published/list', productController.getPublishedProducts.bind(productController));
router.get('/:id', idParamValidation, productController.getProductById.bind(productController));
router.get('/:id/update-time', idParamValidation, productController.getProductUpdateTime.bind(productController));

router.post('/', merchantOnly, productController.createProduct.bind(productController));
router.put('/:id', idParamValidation, merchantOnly, productController.updateProduct.bind(productController));
router.delete('/:id', idParamValidation, merchantOnly, productController.deleteProduct.bind(productController));
router.post('/:id/submit-review', idParamValidation, merchantOnly, productController.submitForReview.bind(productController));

router.patch('/:id/status', idParamValidation, superAdminOnly, productController.updateProductStatus.bind(productController));

export default router;
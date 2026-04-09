package com.ego.service.product.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ego.common.core.exception.BusinessException;
import com.ego.common.core.result.ResultCode;
import com.ego.service.product.domain.entity.Product;
import com.ego.service.product.mapper.ProductMapper;
import com.ego.service.product.service.ProductService;
import org.springframework.stereotype.Service;

@Service
public class ProductServiceImpl extends ServiceImpl<ProductMapper, Product> implements ProductService {

    @Override
    public boolean deductStock(Long productId, Integer quantity) {
        Product product = getById(productId);
        if (product == null) {
            throw new BusinessException(ResultCode.PRODUCT_NOT_EXIST);
        }
        if (product.getStock() < quantity) {
            throw new BusinessException(ResultCode.PRODUCT_STOCK_NOT_ENOUGH);
        }
        product.setStock(product.getStock() - quantity);
        product.setSales(product.getSales() + quantity);
        return updateById(product);
    }

    @Override
    public boolean addStock(Long productId, Integer quantity) {
        Product product = getById(productId);
        if (product == null) {
            throw new BusinessException(ResultCode.PRODUCT_NOT_EXIST);
        }
        product.setStock(product.getStock() + quantity);
        product.setSales(product.getSales() - quantity);
        return updateById(product);
    }
}

package com.ego.service.product.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.ego.service.product.domain.entity.Product;

public interface ProductService extends IService<Product> {
    boolean deductStock(Long productId, Integer quantity);
    boolean addStock(Long productId, Integer quantity);
}

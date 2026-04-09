package com.ego.service.product.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.ego.service.product.domain.entity.Product;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface ProductMapper extends BaseMapper<Product> {
}

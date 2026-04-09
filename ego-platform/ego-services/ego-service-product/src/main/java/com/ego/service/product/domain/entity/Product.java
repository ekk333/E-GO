package com.ego.service.product.domain.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.ego.common.core.domain.TenantEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;
import java.math.BigDecimal;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("pms_product")
public class Product extends TenantEntity {
    private Long categoryId;
    private Long brandId;
    private String productName;
    private String productCode;
    private String mainImage;
    private String images;
    private String description;
    private BigDecimal price;
    private BigDecimal originalPrice;
    private Integer stock;
    private Integer sales;
    private Integer status;
    private Integer auditStatus;
    private String auditRemark;
    private Long merchantId;
    private Integer sort;
    private String unit;
    private BigDecimal weight;
}

package com.ego.service.tenant.domain.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("t_tenant_package")
public class TenantPackage {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String name;

    private BigDecimal price;

    private Integer duration;

    private Integer productLimit;

    private Integer promoterLimit;

    private BigDecimal orderLimit;

    private String features;

    private Integer status;

    private LocalDateTime createTime;

    private LocalDateTime updateTime;
}

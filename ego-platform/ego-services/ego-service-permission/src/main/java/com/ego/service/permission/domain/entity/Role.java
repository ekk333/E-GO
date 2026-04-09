package com.ego.service.permission.domain.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.ego.common.core.domain.TenantEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sys_role")
public class Role extends TenantEntity {
    private String roleName;
    private String roleCode;
    private Integer sort;
    private Integer status;
    private String remark;
}

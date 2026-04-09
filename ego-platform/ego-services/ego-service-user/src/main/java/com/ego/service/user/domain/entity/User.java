package com.ego.service.user.domain.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.ego.common.core.domain.TenantEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("sys_user")
public class User extends TenantEntity {
    private String username;
    private String password;
    private String nickname;
    private String avatar;
    private String phone;
    private String email;
    private Integer gender;
    private Integer userType;
    private Integer status;
    private Long merchantId;
    private String remark;
}

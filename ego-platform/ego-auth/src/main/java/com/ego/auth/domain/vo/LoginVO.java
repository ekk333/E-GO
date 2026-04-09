package com.ego.auth.domain.vo;

import lombok.Data;

@Data
public class LoginVO {
    private Long userId;
    private String token;
    private String username;
    private String nickname;
    private String avatar;
    private Integer userType;
    private Long tenantId;
    private Long merchantId;
}

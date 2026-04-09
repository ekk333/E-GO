package com.ego.service.user.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.ego.service.user.domain.entity.User;

public interface UserService extends IService<User> {
    User getByUsername(String username);
    User getByPhone(String phone);
}

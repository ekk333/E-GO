package com.ego.service.permission.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ego.service.permission.domain.entity.Role;
import com.ego.service.permission.mapper.RoleMapper;
import com.ego.service.permission.service.RoleService;
import org.springframework.stereotype.Service;

@Service
public class RoleServiceImpl extends ServiceImpl<RoleMapper, Role> implements RoleService {
}

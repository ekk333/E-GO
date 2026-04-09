package com.ego.service.permission.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.ego.service.permission.domain.entity.Menu;
import com.ego.service.permission.mapper.MenuMapper;
import com.ego.service.permission.service.MenuService;
import org.springframework.stereotype.Service;
import java.util.ArrayList;
import java.util.List;

@Service
public class MenuServiceImpl extends ServiceImpl<MenuMapper, Menu> implements MenuService {

    @Override
    public List<Menu> getUserMenus(Long userId) {
        return new ArrayList<>();
    }

    @Override
    public List<String> getUserPermissions(Long userId) {
        return new ArrayList<>();
    }
}

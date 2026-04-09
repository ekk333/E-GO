package com.ego.service.permission.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.ego.service.permission.domain.entity.Menu;
import java.util.List;

public interface MenuService extends IService<Menu> {
    List<Menu> getUserMenus(Long userId);
    List<String> getUserPermissions(Long userId);
}

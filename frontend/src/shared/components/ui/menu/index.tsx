"use client";

import { createMenu } from "@gluestack-ui/core/menu/creator";
import type { VariantProps } from "@gluestack-ui/utils/nativewind-utils";
import { tva } from "@gluestack-ui/utils/nativewind-utils";
import React from "react";
import { Pressable, Text, View } from "react-native";

const menuStyle = tva({
  base: "min-w-60 rounded-2xl border border-border bg-card p-1.5 shadow-lg",
});

const menuItemStyle = tva({
  base: "min-w-56 flex-row items-center gap-3 rounded-xl p-3 data-[hover=true]:bg-muted data-[active=true]:bg-muted data-[focus=true]:bg-muted data-[focus=true]:web:outline-none data-[disabled=true]:opacity-40 data-[disabled=true]:web:cursor-not-allowed data-[focus-visible=true]:web:outline data-[focus-visible=true]:web:outline-2 data-[focus-visible=true]:web:outline-ring",
});

const menuBackdropStyle = tva({
  base: "absolute bottom-0 left-0 right-0 top-0 web:cursor-default",
});

const menuSeparatorStyle = tva({
  base: "my-1 h-px w-full bg-border",
});

const menuItemLabelStyle = tva({
  base: "text-foreground",
});

const BackdropPressable = React.forwardRef<
  React.ComponentRef<typeof Pressable>,
  React.ComponentPropsWithoutRef<typeof Pressable> &
    VariantProps<typeof menuBackdropStyle>
>(function BackdropPressable({ className, ...props }, ref) {
  return (
    <Pressable
      ref={ref}
      className={menuBackdropStyle({
        class: className,
      })}
      {...props}
    />
  );
});

type IMenuItemProps = VariantProps<typeof menuItemStyle> & {
  className?: string;
} & React.ComponentPropsWithoutRef<typeof Pressable>;

const Item = React.forwardRef<
  React.ComponentRef<typeof Pressable>,
  IMenuItemProps
>(function Item({ className, ...props }, ref) {
  return (
    <Pressable
      ref={ref}
      className={menuItemStyle({
        class: className,
      })}
      {...props}
    />
  );
});

const Separator = React.forwardRef<
  React.ComponentRef<typeof View>,
  React.ComponentPropsWithoutRef<typeof View> &
    VariantProps<typeof menuSeparatorStyle>
>(function Separator({ className, ...props }, ref) {
  return (
    <View
      ref={ref}
      className={menuSeparatorStyle({ class: className })}
      {...props}
    />
  );
});

const MenuRoot = React.forwardRef<
  React.ComponentRef<typeof View>,
  React.ComponentPropsWithoutRef<typeof View> & { className?: string }
>(function MenuRoot({ className, ...props }, ref) {
  return (
    <View ref={ref} className={menuStyle({ class: className })} {...props} />
  );
});

export const UIMenu = createMenu({
  Root: MenuRoot,
  Item: Item,
  Label: Text,
  Backdrop: BackdropPressable,
  Separator: Separator,
});

type IMenuItemLabelProps = React.ComponentPropsWithoutRef<typeof Text> & {
  className?: string;
};

const Menu = UIMenu;
const MenuItem = UIMenu.Item;
const MenuSeparator = UIMenu.Separator;

function MenuItemLabel({ className, ...props }: IMenuItemLabelProps) {
  return (
    <Text
      className={menuItemLabelStyle({
        class: className,
      })}
      {...props}
    />
  );
}

Menu.displayName = "Menu";
MenuItem.displayName = "MenuItem";
MenuItemLabel.displayName = "MenuItemLabel";
MenuSeparator.displayName = "MenuSeparator";
export { Menu, MenuItem, MenuItemLabel, MenuSeparator };

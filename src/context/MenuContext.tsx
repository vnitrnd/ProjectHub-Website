import {createContext, ReactNode, useCallback, useContext, useState} from 'react';

interface MenuContextValue {
  isProjectsMenuOpen: boolean;
  openProjectsMenu: () => void;
  closeProjectsMenu: () => void;
  toggleProjectsMenu: () => void;
}

const MenuContext = createContext<MenuContextValue | undefined>(undefined);

export function MenuProvider({children}: {children: ReactNode}) {
  const [isProjectsMenuOpen, setIsProjectsMenuOpen] = useState(false);

  const openProjectsMenu = useCallback(() => setIsProjectsMenuOpen(true), []);
  const closeProjectsMenu = useCallback(() => setIsProjectsMenuOpen(false), []);
  const toggleProjectsMenu = useCallback(
    () => setIsProjectsMenuOpen((prev) => !prev),
    []
  );

  return (
    <MenuContext.Provider
      value={{
        isProjectsMenuOpen,
        openProjectsMenu,
        closeProjectsMenu,
        toggleProjectsMenu,
      }}
    >
      {children}
    </MenuContext.Provider>
  );
}

export function useProjectsMenu() {
  const ctx = useContext(MenuContext);
  if (!ctx) {
    throw new Error('useProjectsMenu must be used within MenuProvider');
  }
  return ctx;
}

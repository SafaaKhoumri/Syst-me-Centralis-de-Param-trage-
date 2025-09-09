import { SnackbarProvider } from 'notistack';
import MenuStructureView from './menuStructure/menuStructureView';
import { useEffect } from 'react';

export default function MenuStructureViewWithSnackbar() {
  return (
    <SnackbarProvider maxSnack={3}>
      <MenuStructureView />
    </SnackbarProvider>
  );
}
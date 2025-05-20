import { SnackbarProvider } from 'notistack';
import MenuStructureView from './menuStructure/menuStructureView';

export default function MenuStructureViewWithSnackbar() {
  return (
    <SnackbarProvider maxSnack={3}>
      <MenuStructureView />
    </SnackbarProvider>
  );
}
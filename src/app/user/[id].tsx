import { useLocalSearchParams } from 'expo-router';
import { ProfileView } from '../../components/ProfileView';
import { param } from '../../lib/format';

export default function UserScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ProfileView userId={param(id)} />;
}

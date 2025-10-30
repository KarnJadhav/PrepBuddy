import React, { useState, useEffect } from 'react';
import Header from './Header';
import GroupSidebar from './GroupSidebar';
import GroupChatArea from './GroupChatArea';
import GroupResourcesSidebar from './GroupResourcesSidebar';
import socket from './socket';
import { useAuth } from '../../context/AuthContext';
import GroupCreateDialog from '../../components/GroupCreateDialog';
import FileUploadDialog from '../../components/FileUploadDialog';
import WhiteboardModal from '../../components/WhiteboardModal';

const GroupChatNotesPage = () => {
  const { user, profile } = useAuth();
  const USER_ID = user?.uid || 'student_' + Math.floor(Math.random() * 10000);
  const [groups, setGroups] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [notifications, setNotifications] = useState(0);
  const [search, setSearch] = useState('');
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [whiteboardOpen, setWhiteboardOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!socket.connected) socket.connect();
    socket.emit('register-user', { userId: USER_ID });
    socket.emit('list-groups', { userId: USER_ID });
    socket.on('groups-list', (groups) => {
      setGroups(groups);
    });
    socket.on('group-created', (group) => {
      setGroups((prev) => [...prev, group]);
    });
    socket.on('group-updated', (updatedGroup) => {
      setGroups((prev) => prev.map(g => g.groupId === updatedGroup.groupId ? updatedGroup : g));
      if (selectedGroupId === updatedGroup.groupId) setSelectedGroup(updatedGroup);
    });
    socket.on('receive-message', () => {
      setNotifications(n => n + 1);
    });
    return () => {
      socket.off('groups-list');
      socket.off('group-created');
      socket.off('group-updated');
      socket.off('receive-message');
    };
    // eslint-disable-next-line
  }, [USER_ID, selectedGroupId]);

  useEffect(() => {
    const group = groups.find(g => g.groupId === selectedGroupId);
    setSelectedGroup(group || null);
  }, [groups, selectedGroupId]);

  const handleSearch = (val) => {
    setSearch(val);
  };

  const filteredGroups = search
    ? groups.filter(g => g.name.toLowerCase().includes(search.toLowerCase()) || g.subject.toLowerCase().includes(search.toLowerCase()))
    : groups;

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: '#f4f6fb' }}>
      <Header onSearch={handleSearch} notifications={notifications} profile={profile} />
      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        <GroupSidebar
          groups={filteredGroups}
          selectedGroupId={selectedGroupId}
          onSelectGroup={setSelectedGroupId}
          onCreateGroup={() => setCreateDialogOpen(true)}
        />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <GroupChatArea group={selectedGroup} userId={USER_ID} />
        </div>
        <GroupResourcesSidebar
          group={selectedGroup}
          onUpload={() => setUploadDialogOpen(true)}
          onOpenWhiteboard={() => setWhiteboardOpen(true)}
        />
      </div>
      <GroupCreateDialog
        open={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        onCreate={({ name, subject }) => {
          socket.emit('create-group', { name, subject, userId: USER_ID });
        }}
      />
      <FileUploadDialog
        open={uploadDialogOpen}
        onClose={() => setUploadDialogOpen(false)}
        uploading={uploading}
        onUpload={async (file, desc) => {
          if (!selectedGroup) return;
          setUploading(true);
          const formData = new FormData();
          formData.append('file', file);
          formData.append('desc', desc);
          formData.append('groupId', selectedGroup.groupId);
          formData.append('userId', USER_ID);
          try {
            await fetch('/api/upload', {
              method: 'POST',
              body: formData
            });
            setUploadDialogOpen(false);
          } catch (e) {
            // Optionally show error
          }
          setUploading(false);
        }}
      />
      <WhiteboardModal open={whiteboardOpen} onClose={() => setWhiteboardOpen(false)} />
    </div>
  );
};

export default GroupChatNotesPage;

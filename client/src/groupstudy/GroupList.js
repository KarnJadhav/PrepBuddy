import React from 'react';
import { List, ListItem, ListItemText, ListItemAvatar, Avatar, Button, Chip, Box } from '@mui/material';


const GroupList = ({ groups = [], onJoin, joinedGroupIds = [], onSelect }) => {
  if (!groups.length) return <Box sx={{ textAlign: 'center', color: 'text.secondary', py: 2 }}>No groups found. Create one!</Box>;
  return (
    <List>
      {groups.map(group => (
        <ListItem key={group.id} sx={{ mb: 1, borderRadius: 2, bgcolor: '#f3f6fa', boxShadow: '0 1px 4px #7a63ff11', alignItems: 'center' }}
          secondaryAction={
            joinedGroupIds.includes(group.id) ? (
              <Button variant="contained" color="primary" size="small" onClick={() => onSelect(group)} sx={{ fontWeight: 700 }}>Enter</Button>
            ) : (
              <Button variant="outlined" color="primary" size="small" onClick={() => onJoin(group)} sx={{ fontWeight: 700 }}>Join</Button>
            )
          }
        >
          <ListItemAvatar>
            <Avatar sx={{ bgcolor: '#7a63ff' }}>{group.name[0]}</Avatar>
          </ListItemAvatar>
          <ListItemText primary={<span style={{ fontWeight: 600 }}>{group.name}</span>} secondary={group.desc || ''} />
          {joinedGroupIds.includes(group.id) && <Chip label="Joined" color="success" size="small" sx={{ ml: 2 }} />}
        </ListItem>
      ))}
    </List>
  );
};

export default GroupList;

// Centralized course and lesson data for both course list and detail views

export const courses = [

  // OS
  {
    id: 'os',
    title: 'Operating Systems',
    description: 'Learn about process management, memory, and system architecture',
    teacher: 'Prof. Michael Chen',
    duration: '10 weeks',
    lessons: 6,
    progress: 40,
    image: 'https://images.pexels.com/photos/267507/pexels-photo-267507.jpeg',
  category: 'Programming & Development',
    rating: 4.8,
    lessonsList: [
      { title: 'What is an Operating System?', url: 'https://www.youtube.com/watch?v=ACsLvXuaKxw', duration: '12:10' },
      { title: 'Introduction to OS', url: 'https://www.youtube.com/watch?v=vBURTt97EkA', duration: '15:30' },
      { title: 'Complete OS in one shot', url: 'https://www.youtube.com/watch?v=3obEP8eLsCw', duration: '22:15' },
      { title: 'OS course for beginners', url: 'https://www.youtube.com/watch?v=yK1uBHPdp30', duration: '18:45' },
      { title: 'Fundamentals of OS', url: 'https://www.youtube.com/watch?v=dOiA2nNJpc0', duration: '25:20' },
      { title: 'Computer basics & OS', url: 'https://www.youtube.com/watch?v=fkGCLIQx1MI', duration: '20:00' },
    ],
  },

  // DBMS
  {
    id: 'dbms',
    title: 'Database Management Systems',
    description: 'Full DBMS course from basics to advanced concepts by Learn Coding (27 videos).',
    teacher: 'Learn Coding',
    duration: '8 weeks',
    lessons: 27,
    progress: 0,
  category: 'Programming & Development',
    rating: 4.8,
    lessonsList: [
      { title: 'DBMS Introduction', url: 'https://www.youtube.com/watch?v=H9ICBRHz7Lo', duration: '20' },
      { title: 'What is RDBMS', url: 'https://youtu.be/pFfXhCMlkdk?si=IjX6B6bJEwh7m3l2', duration: '5' },
      { title: 'Difference between RDBMS & Non-RDBMS', url: 'https://youtu.be/o3vLg8SBMos?si=8bQG8GhcsEyhbcFt', duration: '4' },
      { title: 'DBMS Relationship & Types', url: 'https://youtu.be/zaq6aR1S_c8?si=cY-EBk0zEehNBSZI', duration: '10' },
      { title: 'What is Schema', url: 'https://youtu.be/w7i7SjMCUdY?si=Oxyqd-kbncdEez6Q', duration: '7' },
      { title: 'What is Key', url: 'https://youtu.be/PPDERS5MLAs?si=fN6n_0Aeo4XboAHo', duration: '18' },
      { title: 'What is ER Diagram', url: 'https://youtu.be/GBjLgU1WZvo?si=68uiLRD_-SEXA1qf', duration: '10' },
      { title: 'What is EER Model', url: 'https://youtu.be/BMKjteQ5NbU?si=kkOtm4yURieA33Yr', duration: '5' },
      { title: 'What is Codds rule', url: 'https://youtu.be/ibTKQR-86Hg?si=De89VaIlUbuaylyI', duration: '8' },
      { title: 'DBMS Generalization , Specialization ', url: 'https://youtu.be/5dG_pPtHbVg?si=vfZZ_-18gpSRfXAN', duration: '7' },
      { title: 'What is Normalization ', url: 'https://youtu.be/GjnwJ9u33Hg?si=FjZeY6lq-jmEFndE', duration: '7' },
      { title: 'What is Denormalization  ', url: 'https://youtu.be/dVtJ0lUrmAU?si=zp0IA8NUp8N7vfrl', duration: '7' },
      { title: 'DBMS Decomposition (Loss & Lossless ) ', url: 'https://youtu.be/5dG_pPtHbVg?si=vfZZ_-18gpSRfXAN', duration: '7' },
      { title: 'DBMS Generalization , Specialization ', url: 'https://youtu.be/YnressrELUg?si=TGvzsxlKP2eXJfmn', duration: '7' },
      { title: 'DBMS Generalization , Specialization ', url: 'https://youtu.be/5dG_pPtHbVg?si=vfZZ_-18gpSRfXAN', duration: '7' },

    ],
  },

  {
    id: 'cn',
    title: 'Computer Networking',
    description: 'Full CN course from basics to advanced concepts by Learn Coding .',
    teacher: 'Learn Coding',
    duration: '8 weeks',
    lessons: 20,
    progress: 0,
  category: 'Programming & Development',
    rating: 4.8,
    lessonsList: [
      { title: 'What is Computer Network', url: 'https://youtu.be/Hizdc4XVJ1E?si=pUlD6EFwD_UtYHND', duration: '11' },
      { title: 'Difference among LAN, MAN & WAN in Computer Network', url: 'https://youtu.be/ZdOqrDd2Xj8?si=asf9Mhtz4nK9OdZf', duration: '7' },
      { title: 'What is HUB? full Explanation', url: 'https://youtu.be/8yaRjTcIYaQ?si=t6qUXf8_ggh33O8x', duration: '8' },
      { title: 'What is Switch? full Explanation ', url: 'https://youtu.be/-80MVFS5wHk?si=ZTjeONaCykN01Ea3', duration: '8' },
      { title: 'What is Router', url: 'https://youtu.be/-qQvdV_KdFk?si=m7luN-Vv1B7S_QHV', duration: '7' },
      { title: 'What is Repeater', url: 'https://youtu.be/-qQvdV_KdFk?si=0llTCF12LB0BJOz5', duration: '6' },
      { title: 'What is Bridge', url: 'https://youtu.be/CHeDN82UPGw?si=jYlCu4GTs7q5eu-j', duration: '6' },
      { title: 'What is Gateway', url: 'https://youtu.be/qTrhxMWh7uc?si=FiYaw4A8QfYHUwZA', duration: '6' },
      { title: 'What is NIC', url: 'https://youtu.be/5M7VGQFRrhY?si=X7B9G_7tNAmRm6gg', duration: '5' },
      { title: 'What is MODEM', url: 'https://youtu.be/wtGDuidCOds?si=0no94IZDKiqXnvjk', duration: '4' },
      { title: 'What is Topology', url: 'https://youtu.be/gGTDFG2Q_UM?si=Zfb1QtS0aIPv57-G', duration: '22' },
      { title: 'What is Protocol', url: 'https://youtu.be/6T6eXk2mAx8?si=FJVyWtTDyxEEy-Cw', duration: '9' },
      { title: 'Types of Protocol ', url: 'https://youtu.be/M60fjg6FcXk?si=CubVD_QiJgeLZB4p', duration: '7' },
      { title: 'Difference between TCP and UDP', url: 'https://youtu.be/4ksqUnW7eak?si=TPRGv6AcHlXyGbFQ', duration: '6' },
      { title: 'Data Transmission Modes | Simplex, Half Duplex & Full Duplex', url: 'https://youtu.be/ttBKCvczcIQ?si=sPYq0LZ2t1AVh9R3', duration: '7' },
      { title: 'Data Transmission in Computer Networks', url: 'https://youtu.be/seG-aeL3LdA?si=qT0-LzpR1IPfyNE3', duration: '7' },
      { title: 'Data Communication in Networking | Components of Data Communication', url: 'https://youtu.be/QFjAY6yzMgo?si=dxb43ZbYC4ArHAcy', duration: '7' },
      { title: 'Networking Most Important MCQs', url: 'https://youtu.be/-TADHkCtRZ8?si=swu0fP3_voOWQZzD', duration: '7' },
      { title: 'what is ip address', url: 'https://youtu.be/zFyl_zaRYuQ?si=rxUGLtfYzfs8J4me', duration: '7' },
      { title: 'Difference between IPv4 and IPv6', url: 'https://youtu.be/Ieib1_yRHxc?si=lEg_3BeG35H93L_Q', duration: '7' },
    



    ],
  },



];

import React from 'react';
import styled from '@emotion/styled';

import dsPalette from '@constants/ds-palette';

const ProjectBadge = () => (
  <Root>
    <shamp-badge project="blog" />
  </Root>
);

const Root = styled.div({
  display: 'flex',
  '--shamp-badge-primary': dsPalette.themePrimary.toString(),
});

export default ProjectBadge;

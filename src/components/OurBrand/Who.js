import React from "react";
import styled from "styled-components";
import Heading from "../../styled/Heading";
import Paragraph from "../../styled/Paragraph";
import ClubHouseCard from "../../styled/ClubHouseCard";

const Wrapper = styled.section`
  margin: 0 20px;
  padding: 12px 0 40px;
  text-align: center;
  @media (min-width: 992px) {
    margin: 0 40px;
  }
  h2 {
    color: ${(props) => props.theme.color.ink};
  }
  p {
    color: ${(props) => props.theme.color.inkMuted};
  }
  .inner {
    margin-top: 24px;
    @media (min-width: 768px) {
      display: flex;
      gap: 20px;
      justify-content: center;
      > div {
        flex: 1;
        width: auto;
      }
    }
  }
`;

const list = [
  {
    image: "/images/team-1.svg",
    title: "Walter (Product & UX)",
    text: "Turns complex workflows into interfaces operators can trust in the field.",
  },
  {
    image: "/images/team-2.svg",
    title: "Elisha Bere (Lead engineer)",
    text: "Leads software and IoT engineering, from the app and the cloud to the device in your hand.",
  },
  {
    image: "/images/team-3.svg",
    title: "Ngoni (Software & systems)",
    text: "Ships reliable services, integrations, and telemetry pipelines under real load.",
  },
];

function Who() {
  return (
    <Wrapper id="team">
      <Heading>Meet your team</Heading>
      <Paragraph>
        A small, senior team that brings design, software and hardware together.
      </Paragraph>
      <div className="inner">
        {list.map((item, i) => (
          <ClubHouseCard
            key={i}
            image={item.image}
            title={item.title}
            text={item.text}
          />
        ))}
      </div>
    </Wrapper>
  );
}

export default Who;

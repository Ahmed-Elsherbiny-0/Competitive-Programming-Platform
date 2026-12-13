using Application.Tests.Dtos;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Topics.Dtos
{
    public  record TopicResponseDto(string Content ,string Title ,List<TestDto> Tests,int TimeToRead,bool IsCompleted);
}

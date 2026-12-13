using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Tests.Dtos
{
    public  record TestDto(int Id,int TopicId,string Title ,List<QuestionDto> Questions);
}
